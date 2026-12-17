package com.brewandbloom.backend.service.inventory;

import com.brewandbloom.backend.dto.inventory.InventoryDtos.*;
import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.*;
import com.brewandbloom.backend.exception.*;
import com.brewandbloom.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@PreAuthorize("hasRole('ADMIN')")
public class InventoryAdminService {
    private final InventoryItemRepository items;
    private final InventoryStockMovementRepository movements;
    private final ProductRecipeItemRepository baseRecipes;
    private final ProductSizeRecipeItemRepository sizeRecipes;
    private final CustomizationOptionRecipeItemRepository optionRecipes;
    private final ProductRepository products;
    private final ProductSizeRepository sizes;
    private final CustomizationOptionRepository options;
    private final ProductCustomizationGroupRepository assignments;
    private final UserRepository users;
    private final InventoryLedger ledger;

    @Transactional(readOnly=true)
    public List<Item> list() {
        return items.findAllByOrderByNameAsc().stream().map(this::view).toList();
    }

    public Item create(ItemInput input) {
        ledger.lockRecipes(true);
        InventoryItem item = new InventoryItem();
        item.setUnit(input.unit());
        setDetails(item, input);
        return view(items.saveAndFlush(item));
    }

    public Item update(UUID id, ItemInput input) {
        ledger.lockRecipes(true);
        InventoryItem item = ledger.lockItems(List.of(id)).get(id);
        if (item.getUnit() != input.unit())
            throw new BusinessRuleException("Inventory units cannot be changed.");
        setDetails(item, input);
        return view(item);
    }

    private void setDetails(InventoryItem item, ItemInput input) {
        String name = input.name().trim();
        if (name.isBlank()) throw new BusinessRuleException("Name is required.");
        boolean exists = item.getId() == null ? items.existsByNameIgnoreCase(name)
                : items.existsByNameIgnoreCaseAndIdNot(name,item.getId());
        if (exists) throw new BusinessRuleException("An inventory item with this name already exists.");
        InventoryLedger.validateQuantity(input.reorderLevel(), item.getUnit());
        item.setName(name);
        item.setDescription(input.description() == null ? null : input.description().trim());
        item.setReorderLevel(input.reorderLevel());
    }

    public Item setActive(UUID id, boolean active) {
        ledger.lockRecipes(true);
        InventoryItem item = ledger.lockItems(List.of(id)).get(id);
        if (!active && (item.getCurrentStock().signum() != 0
                || baseRecipes.existsByInventoryItem_Id(id) || sizeRecipes.existsByInventoryItem_Id(id)
                || optionRecipes.existsByInventoryItem_Id(id)))
            throw new BusinessRuleException("Clear stock and remove the ingredient from recipes first.");
        item.setActive(active);
        return view(item);
    }

    public Item stock(UUID id, StockInput input) {
        InventoryItem item = ledger.lockItems(List.of(id)).get(id);
        BigDecimal delta = input.quantity();
        switch(input.type()) {
            case STOCK_IN, STOCK_OUT, WASTE -> {
                if (delta.signum() <= 0) throw new BusinessRuleException("Enter a positive quantity.");
                if (input.type() != InventoryMovementType.STOCK_IN) delta = delta.negate();
            }
            case ADJUSTMENT -> {}
            default -> throw new BusinessRuleException("Order movements are generated automatically.");
        }
        var auth = SecurityContextHolder.getContext().getAuthentication();
        User actor = users.findByEmailIgnoreCase(auth.getName())
                .filter(User::isActive).orElseThrow(() -> new AccessDeniedException("Invalid user."));
        ledger.apply(item,delta,input.type(),input.reason().trim(),null,actor);
        return view(item);
    }

    @Transactional(readOnly=true)
    public MovementPage history(UUID itemId, int page, int size) {
        if (page < 0 || size < 1 || size > 100) throw new BusinessRuleException("Invalid page or size.");
        var pageable = PageRequest.of(page,size);
        var result = itemId == null ? movements.findAllByOrderByCreatedAtDescIdDesc(pageable)
                : movements.findByInventoryItem_IdOrderByCreatedAtDescIdDesc(itemId,pageable);
        return new MovementPage(result.map(this::movement).getContent(),page,result.getTotalPages(),result.getTotalElements());
    }

    @Transactional(readOnly=true)
    public Catalog catalog() {
        var byProduct = sizes.findAll().stream().collect(Collectors.groupingBy(s -> s.getProduct().getId()));
        List<ProductEntry> ps = products.findAllByOrderByNameAsc().stream().map(p -> new ProductEntry(
                p.getId(),p.getName(),p.isInventoryTrackingEnabled(),p.isActive(),
                byProduct.getOrDefault(p.getId(),List.of()).stream()
                        .sorted(Comparator.comparing(ProductSize::getName))
                        .map(s -> new SizeEntry(s.getId(),p.getId(),s.getName(),s.isAvailable())).toList())).toList();
        List<OptionEntry> os = options.findAll().stream().map(o -> new OptionEntry(o.getId(),o.getName(),
                o.getCustomizationGroup().getName(),o.getCustomizationGroup().getId(),
                o.isInventoryTrackingEnabled(),o.isActive()))
                .sorted(Comparator.comparing(OptionEntry::groupName).thenComparing(OptionEntry::name)).toList();
        return new Catalog(ps,os);
    }

    @Transactional(readOnly=true)
    public List<RecipeLine> recipe(Target target, UUID id, UUID productId, UUID sizeId) {
        validateScope(target,id,productId,sizeId);
        return switch(target) {
            case PRODUCT -> baseRecipes.findByProduct_IdOrderByInventoryItem_NameAsc(id).stream()
                    .map(r -> line(r.getInventoryItem(),r.getQuantityRequired())).toList();
            case SIZE -> sizeRecipes.findByProductSize_IdOrderByInventoryItem_NameAsc(id).stream()
                    .map(r -> line(r.getInventoryItem(),r.getQuantityRequired())).toList();
            case OPTION -> optionRows(id,productId,sizeId).stream()
                    .map(r -> line(r.getInventoryItem(),r.getQuantityRequired())).toList();
        };
    }

    public List<RecipeLine> saveRecipe(Target target, UUID id, UUID productId, UUID sizeId, RecipeInput input) {
        ledger.lockRecipes(true);
        validateScope(target,id,productId,sizeId);
        Product p = target == Target.PRODUCT ? product(id) : target == Target.SIZE ? size(id).getProduct() : null;
        CustomizationOption option = target == Target.OPTION ? option(id) : null;
        if (input.ingredients().isEmpty() && ((p != null && p.isInventoryTrackingEnabled())
                || (option != null && option.isInventoryTrackingEnabled())))
            throw new BusinessRuleException("Disable inventory tracking before clearing a recipe.");
        Set<UUID> ids = new HashSet<>();
        for (Ingredient i : input.ingredients()) if (!ids.add(i.itemId()))
            throw new BusinessRuleException("Duplicate ingredient in recipe.");
        Map<UUID,InventoryItem> locked = ledger.lockItems(ids);
        for (Ingredient i : input.ingredients()) {
            InventoryItem item = locked.get(i.itemId());
            InventoryLedger.validateQuantity(i.quantity(),item.getUnit());
            if (!item.isActive() || i.quantity().signum() <= 0)
                throw new BusinessRuleException("Recipes require active ingredients and positive quantities.");
        }
        switch(target) {
            case PRODUCT -> {
                baseRecipes.deleteAll(baseRecipes.findByProduct_IdOrderByInventoryItem_NameAsc(id)); baseRecipes.flush();
                for (Ingredient i : input.ingredients()) {
                    ProductRecipeItem r = new ProductRecipeItem(); r.setProduct(p);
                    r.setInventoryItem(locked.get(i.itemId())); r.setQuantityRequired(i.quantity()); baseRecipes.save(r);
                }
            }
            case SIZE -> {
                ProductSize s = size(id);
                sizeRecipes.deleteAll(sizeRecipes.findByProductSize_IdOrderByInventoryItem_NameAsc(id)); sizeRecipes.flush();
                for (Ingredient i : input.ingredients()) {
                    ProductSizeRecipeItem r = new ProductSizeRecipeItem(); r.setProductSize(s);
                    r.setInventoryItem(locked.get(i.itemId())); r.setQuantityRequired(i.quantity()); sizeRecipes.save(r);
                }
            }
            case OPTION -> {
                optionRecipes.deleteAll(optionRows(id,productId,sizeId)); optionRecipes.flush();
                for (Ingredient i : input.ingredients()) {
                    CustomizationOptionRecipeItem r = new CustomizationOptionRecipeItem(); r.setCustomizationOption(option);
                    r.setProduct(productId == null ? null : product(productId));
                    r.setProductSize(sizeId == null ? null : size(sizeId));
                    r.setInventoryItem(locked.get(i.itemId())); r.setQuantityRequired(i.quantity()); optionRecipes.save(r);
                }
            }
        }
        return recipe(target,id,productId,sizeId);
    }

    public void tracking(Target target, UUID id, boolean enabled) {
        ledger.lockRecipes(true);
        if (target == Target.PRODUCT) {
            Product p = product(id);
            if (enabled) {
                var available = sizes.findByProduct_IdAndAvailableTrueOrderByDisplayOrderAscNameAsc(id);
                boolean hasSizes = sizes.countByProduct_Id(id) > 0;
                if ((!hasSizes && !baseRecipes.existsByProduct_Id(id))
                    || (hasSizes && (available.isEmpty() || available.stream().anyMatch(s -> !sizeRecipes.existsByProductSize_Id(s.getId())))))
                    throw new BusinessRuleException("Configure a base recipe or every available size recipe first.");
            }
            p.setInventoryTrackingEnabled(enabled);
        } else if (target == Target.OPTION) {
            CustomizationOption o = option(id);
            // A global recipe is the safe fallback for any new menu assignment.
            if (enabled && optionRows(id,null,null).isEmpty())
                throw new BusinessRuleException("Configure a global option recipe before enabling tracking.");
            o.setInventoryTrackingEnabled(enabled);
        } else throw new BusinessRuleException("Tracking is configured on the parent product.");
    }

    private void validateScope(Target target, UUID id, UUID productId, UUID sizeId) {
        if (target != Target.OPTION && (productId != null || sizeId != null))
            throw new BusinessRuleException("Only options support recipe scope.");
        switch(target) {
            case PRODUCT -> product(id);
            case SIZE -> size(id);
            case OPTION -> {
                CustomizationOption o = option(id);
                if (productId != null && sizeId != null)
                    throw new BusinessRuleException("Select only one option scope.");
                Product p = productId != null ? product(productId) : sizeId != null ? size(sizeId).getProduct() : null;
                if (p != null && !assignments.existsByProduct_IdAndCustomizationGroup_Id(p.getId(),o.getCustomizationGroup().getId()))
                    throw new BusinessRuleException("Option group is not assigned to this product.");
            }
        }
    }

    private List<CustomizationOptionRecipeItem> optionRows(UUID id, UUID productId, UUID sizeId) {
        if (sizeId != null) return optionRecipes.findByCustomizationOption_IdAndProductIsNullAndProductSize_IdOrderByInventoryItem_NameAsc(id,sizeId);
        if (productId != null) return optionRecipes.findByCustomizationOption_IdAndProduct_IdAndProductSizeIsNullOrderByInventoryItem_NameAsc(id,productId);
        return optionRecipes.findByCustomizationOption_IdAndProductIsNullAndProductSizeIsNullOrderByInventoryItem_NameAsc(id);
    }
    private Product product(UUID id) { return products.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found.")); }
    private ProductSize size(UUID id) { return sizes.findById(id).orElseThrow(() -> new ResourceNotFoundException("Size not found.")); }
    private CustomizationOption option(UUID id) { return options.findById(id).orElseThrow(() -> new ResourceNotFoundException("Option not found.")); }
    private RecipeLine line(InventoryItem i, BigDecimal q) { return new RecipeLine(i.getId(),i.getName(),i.getUnit(),q); }
    private Item view(InventoryItem i) {
        return new Item(i.getId(),i.getName(),i.getDescription(),i.getUnit(),i.getCurrentStock(),i.getReorderLevel(),
                i.isActive(), i.isActive() && i.getCurrentStock().compareTo(i.getReorderLevel()) <= 0);
    }
    private Movement movement(InventoryStockMovement m) {
        return new Movement(m.getId(),m.getInventoryItem().getId(),m.getInventoryItem().getName(),m.getInventoryItem().getUnit(),
                m.getMovementType(),m.getQuantityChange(),m.getQuantityBefore(),m.getQuantityAfter(),m.getReason(),
                m.getOrder() == null ? null : m.getOrder().getOrderNumber(),
                m.getCreatedBy() == null ? null : m.getCreatedBy().getFirstName()+" "+m.getCreatedBy().getLastName(),m.getCreatedAt());
    }
}
