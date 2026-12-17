package com.brewandbloom.backend.service.inventory;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.InventoryMovementType;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.*;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(propagation=Propagation.MANDATORY)
public class InventoryOrderService {
    private final OrderItemRepository orderItems;
    private final OrderItemCustomizationRepository customizations;
    private final ProductRecipeItemRepository baseRecipes;
    private final ProductSizeRecipeItemRepository sizeRecipes;
    private final CustomizationOptionRecipeItemRepository optionRecipes;
    private final InventoryStockMovementRepository movements;
    private final InventoryLedger ledger;
    private final EntityManager em;

    public void deductForOrder(Order order) {
        ledger.lockRecipes(false);
        if (movements.existsByOrder_IdAndMovementType(order.getId(),InventoryMovementType.ORDER_DEDUCTION)) return;
        var lines = orderItems.findByOrder_IdOrderByCreatedAtAsc(order.getId());
        if (lines.isEmpty()) return;
        Map<UUID, BigDecimal> needs = new HashMap<>();
        Set<UUID> refreshedProducts = new HashSet<>();
        Set<UUID> refreshedOptions = new HashSet<>();
        for (OrderItem line : lines) {
            Product p = line.getProduct();
            if (refreshedProducts.add(p.getId())) em.refresh(p);
            if (!p.isInventoryTrackingEnabled()) continue;
            BigDecimal count = BigDecimal.valueOf(line.getQuantity());
            if (line.getProductSize() != null) {
                var rows = sizeRecipes.findByProductSize_IdOrderByInventoryItem_NameAsc(line.getProductSize().getId());
                if (rows.isEmpty()) missing(line.getProductName());
                for (var row : rows) add(needs,row.getInventoryItem(),row.getQuantityRequired(),count);
            } else {
                var rows = baseRecipes.findByProduct_IdOrderByInventoryItem_NameAsc(p.getId());
                if (rows.isEmpty()) missing(line.getProductName());
                for (var row : rows) add(needs,row.getInventoryItem(),row.getQuantityRequired(),count);
            }
        }
        for (OrderItemCustomization selected : customizations.findByOrderItem_IdIn(lines.stream().map(OrderItem::getId).toList())) {
            CustomizationOption option = selected.getCustomizationOption();
            if (refreshedOptions.add(option.getId())) em.refresh(option);
            if (!option.isInventoryTrackingEnabled()) continue;
            OrderItem line = selected.getOrderItem();
            UUID id = option.getId();
            List<CustomizationOptionRecipeItem> rows = line.getProductSize() == null ? List.of()
                    : optionRecipes.findByCustomizationOption_IdAndProductIsNullAndProductSize_IdOrderByInventoryItem_NameAsc(id,line.getProductSize().getId());
            if (rows.isEmpty()) rows = optionRecipes.findByCustomizationOption_IdAndProduct_IdAndProductSizeIsNullOrderByInventoryItem_NameAsc(id,line.getProduct().getId());
            if (rows.isEmpty()) rows = optionRecipes.findByCustomizationOption_IdAndProductIsNullAndProductSizeIsNullOrderByInventoryItem_NameAsc(id);
            if (rows.isEmpty()) missing(selected.getOptionName());
            for (var row : rows) add(needs,row.getInventoryItem(),row.getQuantityRequired(),BigDecimal.valueOf(line.getQuantity()));
        }
        var locked = ledger.lockItems(needs.keySet());
        for (var e : locked.entrySet())
            ledger.apply(e.getValue(),needs.get(e.getKey()).negate(),InventoryMovementType.ORDER_DEDUCTION,
                    "Order placed: "+order.getOrderNumber(),order,null);
    }

    public void restoreForCancelledOrder(Order order) {
        if (movements.existsByOrder_IdAndMovementType(order.getId(),InventoryMovementType.ORDER_RESTORATION)) return;
        var original = movements.findByOrder_IdAndMovementTypeOrderByIdAsc(order.getId(),InventoryMovementType.ORDER_DEDUCTION);
        Map<UUID, BigDecimal> amounts = new HashMap<>();
        for (var m : original) amounts.merge(m.getInventoryItem().getId(),m.getQuantityChange().negate(),BigDecimal::add);
        var locked = ledger.lockItems(amounts.keySet());
        for (var e : locked.entrySet())
            ledger.apply(e.getValue(),amounts.get(e.getKey()),InventoryMovementType.ORDER_RESTORATION,
                    "Order cancelled: "+order.getOrderNumber(),order,null);
    }

    private void add(Map<UUID, BigDecimal> result, InventoryItem item, BigDecimal quantity, BigDecimal count) {
        result.merge(item.getId(),quantity.multiply(count),BigDecimal::add);
    }
    private void missing(String name) { throw new BusinessRuleException("Inventory recipe is missing for "+name+". Please ask staff."); }
}
