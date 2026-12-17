package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.CartItemResponse;
import com.brewandbloom.backend.dto.response.CartResponse;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.*;
import com.brewandbloom.backend.service.CartService;
import com.brewandbloom.backend.service.PriceCalculationService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CartServiceImpl implements CartService {

    private static final int MAX_CART_ITEMS = 50;

    private static final BigDecimal ZERO =
            new BigDecimal("0.00");

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;

    private final CartItemCustomizationRepository
            cartItemCustomizationRepository;

    private final CartUserLockRepository cartUserLockRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductSizeRepository productSizeRepository;

    private final CustomizationOptionRepository
            customizationOptionRepository;

    private final PriceCalculationService priceCalculationService;

    // ==========================================
    // LEGACY CUSTOMER CART OPERATIONS
    // ==========================================

    @Override
    public CartResponse getCart(String email) {

        User user = getCustomer(email);

        return cartRepository.findByUser_Id(user.getId())
                .map(this::buildCartResponse)
                .orElseGet(this::buildEmptyCartResponse);
    }

    @Override
    @Transactional
    public CartResponse addItem(
            String email,
            CartItemRequest request
    ) {

        return addItemToCart(
                getOrCreateCartForUpdate(email),
                request
        );
    }

    @Override
    @Transactional
    public CartResponse updateItem(
            String email,
            UUID itemId,
            CartItemRequest request
    ) {

        return updateCartItem(
                getExistingCartForUpdate(email),
                itemId,
                request
        );
    }

    @Override
    @Transactional
    public CartResponse updateQuantity(
            String email,
            UUID itemId,
            CartQuantityRequest request
    ) {

        return updateCartItemQuantity(
                getExistingCartForUpdate(email),
                itemId,
                request
        );
    }

    @Override
    @Transactional
    public CartResponse removeItem(
            String email,
            UUID itemId
    ) {

        return removeCartItem(
                getExistingCartForUpdate(email),
                itemId
        );
    }

    @Override
    @Transactional
    public CartResponse clearCart(String email) {

        User user = getLockedCustomer(email);

        Cart cart = cartRepository
                .findByUserIdForUpdate(user.getId())
                .orElse(null);

        return cart == null
                ? buildEmptyCartResponse()
                : clearCartContents(cart);
    }

    // ==========================================
    // SHARED CART OPERATIONS
    // Caller must validate and lock cart owner.
    // ==========================================

    @Transactional(propagation = Propagation.MANDATORY)
    public CartResponse addItemToCart(
            Cart cart,
            CartItemRequest request
    ) {

        if (cartItemRepository.countByCart_Id(cart.getId())
                >= MAX_CART_ITEMS) {

            throw new BusinessRuleException(
                    "Cart cannot contain more than "
                            + MAX_CART_ITEMS + " items"
            );
        }

        PriceCalculationResponse price =
                validateConfiguration(request);

        CartItem item = new CartItem();

        item.setCart(cart);

        applyConfiguration(item, request, price);

        CartItem savedItem =
                cartItemRepository.saveAndFlush(item);

        saveCustomizations(
                savedItem,
                request.getCustomizationOptionIds()
        );

        touchCart(cart);

        return buildCartResponse(cart);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public CartResponse updateCartItem(
            Cart cart,
            UUID itemId,
            CartItemRequest request
    ) {

        CartItem item = getOwnedItem(cart, itemId);

        PriceCalculationResponse price =
                validateConfiguration(request);

        applyConfiguration(item, request, price);

        item.setUpdatedAt(Instant.now());

        CartItem savedItem =
                cartItemRepository.saveAndFlush(item);

        cartItemCustomizationRepository
                .deleteByCartItem_Id(savedItem.getId());

        cartItemCustomizationRepository.flush();

        saveCustomizations(
                savedItem,
                request.getCustomizationOptionIds()
        );

        touchCart(cart);

        return buildCartResponse(cart);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public CartResponse updateCartItemQuantity(
            Cart cart,
            UUID itemId,
            CartQuantityRequest request
    ) {

        CartItem item = getOwnedItem(cart, itemId);

        List<UUID> optionIds =
                getSelectedOptionIds(item.getId());

        PriceCalculationRequest priceRequest =
                createPriceRequest(
                        item.getProduct().getId(),
                        getProductSizeId(item),
                        optionIds,
                        request.getQuantity()
                );

        priceCalculationService.calculatePrice(priceRequest);

        item.setQuantity(request.getQuantity());
        item.setUpdatedAt(Instant.now());

        cartItemRepository.saveAndFlush(item);

        touchCart(cart);

        return buildCartResponse(cart);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public CartResponse removeCartItem(
            Cart cart,
            UUID itemId
    ) {

        CartItem item = getOwnedItem(cart, itemId);

        cartItemCustomizationRepository
                .deleteByCartItem_Id(item.getId());

        cartItemCustomizationRepository.flush();

        cartItemRepository.delete(item);
        cartItemRepository.flush();

        touchCart(cart);

        return buildCartResponse(cart);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public CartResponse clearCartContents(Cart cart) {

        cartItemCustomizationRepository
                .deleteByCartItem_Cart_Id(cart.getId());

        cartItemCustomizationRepository.flush();

        List<CartItem> items =
                cartItemRepository
                        .findByCart_IdOrderByCreatedAtAsc(
                                cart.getId()
                        );

        cartItemRepository.deleteAll(items);
        cartItemRepository.flush();

        touchCart(cart);

        return buildCartResponse(cart);
    }

    // ==========================================
    // CUSTOMER VALIDATION
    // ==========================================

    private User getCustomer(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customer not found"
                        )
                );

        validateCustomer(user);

        return user;
    }

    private User getLockedCustomer(String email) {

        User user = cartUserLockRepository
                .findByEmailForUpdate(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Customer not found"
                        )
                );

        validateCustomer(user);

        return user;
    }

    private void validateCustomer(User user) {

        if (!user.isActive()
                || user.getRole() != Role.CUSTOMER) {

            throw new AccessDeniedException(
                    "Only active customers can access shopping carts"
            );
        }
    }

    // ==========================================
    // CUSTOMER CART OWNERSHIP
    // ==========================================

    private Cart getOrCreateCartForUpdate(String email) {

        User user = getLockedCustomer(email);

        return cartRepository
                .findByUserIdForUpdate(user.getId())
                .orElseGet(() -> {

                    Cart cart = new Cart();

                    cart.setUser(user);

                    return cartRepository.saveAndFlush(cart);
                });
    }

    private Cart getExistingCartForUpdate(String email) {

        User user = getLockedCustomer(email);

        return cartRepository
                .findByUserIdForUpdate(user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Shopping cart not found"
                        )
                );
    }

    private CartItem getOwnedItem(
            Cart cart,
            UUID itemId
    ) {

        return cartItemRepository
                .findByIdAndCart_Id(itemId, cart.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Cart item not found"
                        )
                );
    }

    private void touchCart(Cart cart) {

        cart.setUpdatedAt(Instant.now());

        cartRepository.saveAndFlush(cart);
    }

    // ==========================================
    // PRICE VALIDATION
    // ==========================================

    private PriceCalculationResponse validateConfiguration(
            CartItemRequest request
    ) {

        return priceCalculationService.calculatePrice(
                createPriceRequest(
                        request.getProductId(),
                        request.getProductSizeId(),
                        request.getCustomizationOptionIds(),
                        request.getQuantity()
                )
        );
    }

    private PriceCalculationRequest createPriceRequest(
            UUID productId,
            UUID productSizeId,
            List<UUID> optionIds,
            Integer quantity
    ) {

        PriceCalculationRequest request =
                new PriceCalculationRequest();

        request.setProductId(productId);
        request.setProductSizeId(productSizeId);
        request.setCustomizationOptionIds(optionIds);
        request.setQuantity(quantity);

        return request;
    }

    private void applyConfiguration(
            CartItem item,
            CartItemRequest request,
            PriceCalculationResponse price
    ) {

        Product product = productRepository
                .findById(price.getProductId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );

        ProductSize productSize = null;

        if (price.getProductSizeId() != null) {

            productSize = productSizeRepository
                    .findByIdAndProduct_IdAndAvailableTrue(
                            price.getProductSizeId(),
                            product.getId()
                    )
                    .orElseThrow(() ->
                            new BusinessRuleException(
                                    "Selected product size is unavailable"
                            )
                    );
        }

        item.setProduct(product);
        item.setProductSize(productSize);
        item.setQuantity(price.getQuantity());

        item.setSpecialInstructions(
                normalizeInstructions(
                        request.getSpecialInstructions()
                )
        );
    }

    private String normalizeInstructions(String instructions) {

        if (instructions == null
                || instructions.isBlank()) {

            return null;
        }

        String normalized = instructions.trim();

        if (normalized.length() > 500) {

            throw new BusinessRuleException(
                    "Special instructions cannot exceed 500 characters"
            );
        }

        return normalized;
    }

    // ==========================================
    // CUSTOMIZATION MANAGEMENT
    // ==========================================

    private void saveCustomizations(
            CartItem item,
            List<UUID> optionIds
    ) {

        List<CartItemCustomization> customizations =
                new ArrayList<>();

        for (UUID optionId : optionIds) {

            CartItemCustomization customization =
                    new CartItemCustomization();

            customization.setCartItem(item);

            customization.setCustomizationOption(
                    customizationOptionRepository
                            .getReferenceById(optionId)
            );

            customizations.add(customization);
        }

        if (!customizations.isEmpty()) {

            cartItemCustomizationRepository
                    .saveAllAndFlush(customizations);
        }
    }

    private List<UUID> getSelectedOptionIds(UUID itemId) {

        return cartItemCustomizationRepository
                .findByCartItem_Id(itemId)
                .stream()
                .map(customization ->
                        customization
                                .getCustomizationOption()
                                .getId()
                )
                .toList();
    }

    private UUID getProductSizeId(CartItem item) {

        return item.getProductSize() == null
                ? null
                : item.getProductSize().getId();
    }

    // ==========================================
    // ITEM RESPONSE
    // ==========================================

    private CartItemResponse buildItemResponse(CartItem item) {

        List<UUID> optionIds =
                getSelectedOptionIds(item.getId());

        Product product = item.getProduct();

        ProductSize productSize = item.getProductSize();

        CartItemResponse.CartItemResponseBuilder builder =
                CartItemResponse.builder()
                        .id(item.getId())
                        .productId(product.getId())
                        .productName(product.getName())
                        .productSlug(product.getSlug())
                        .productImageUrl(product.getImageUrl())
                        .productSizeId(getProductSizeId(item))
                        .sizeName(
                                productSize == null
                                        ? null
                                        : productSize.getName()
                        )
                        .quantity(item.getQuantity())
                        .specialInstructions(
                                item.getSpecialInstructions()
                        )
                        .customizationOptionIds(optionIds)
                        .createdAt(item.getCreatedAt())
                        .updatedAt(item.getUpdatedAt());

        try {

            PriceCalculationResponse price =
                    priceCalculationService.calculatePrice(
                            createPriceRequest(
                                    product.getId(),
                                    getProductSizeId(item),
                                    optionIds,
                                    item.getQuantity()
                            )
                    );

            return builder
                    .basePrice(price.getBasePrice())
                    .customizationTotal(
                            price.getCustomizationTotal()
                    )
                    .unitPrice(price.getUnitPrice())
                    .totalPrice(price.getTotalPrice())
                    .selectedCustomizations(
                            price.getSelectedCustomizations()
                    )
                    .valid(true)
                    .validationMessage(null)
                    .build();

        } catch (BusinessRuleException
                 | ResourceNotFoundException exception) {

            return builder
                    .basePrice(null)
                    .customizationTotal(null)
                    .unitPrice(null)
                    .totalPrice(null)
                    .selectedCustomizations(List.of())
                    .valid(false)
                    .validationMessage(exception.getMessage())
                    .build();
        }
    }

    // ==========================================
    // SHARED CART RESPONSE
    // ==========================================

    @Transactional(
            readOnly = true,
            propagation = Propagation.MANDATORY
    )
    public CartResponse buildCartResponse(Cart cart) {

        List<CartItemResponse> items =
                cartItemRepository
                        .findByCart_IdOrderByCreatedAtAsc(
                                cart.getId()
                        )
                        .stream()
                        .map(this::buildItemResponse)
                        .toList();

        long totalQuantity = items.stream()
                .mapToLong(CartItemResponse::getQuantity)
                .sum();

        int invalidItemCount = (int) items.stream()
                .filter(item -> !item.isValid())
                .count();

        BigDecimal subtotal = items.stream()
                .filter(CartItemResponse::isValid)
                .map(CartItemResponse::getTotalPrice)
                .reduce(ZERO, BigDecimal::add);

        return CartResponse.builder()
                .cartId(cart.getId())
                .items(items)
                .itemCount(items.size())
                .totalQuantity(totalQuantity)
                .invalidItemCount(invalidItemCount)
                .subtotal(subtotal)
                .currency("LKR")
                .checkoutAllowed(
                        !items.isEmpty()
                                && invalidItemCount == 0
                )
                .createdAt(cart.getCreatedAt())
                .updatedAt(cart.getUpdatedAt())
                .build();
    }

    public CartResponse buildEmptyCartResponse() {

        return CartResponse.builder()
                .cartId(null)
                .items(List.of())
                .itemCount(0)
                .totalQuantity(0)
                .invalidItemCount(0)
                .subtotal(ZERO)
                .currency("LKR")
                .checkoutAllowed(false)
                .createdAt(null)
                .updatedAt(null)
                .build();
    }

    // ==========================================
    // SELECTED CART ITEM VALIDATION
    // Caller must lock the cart before using these methods.
    // ==========================================

    private List<CartItem> getSelectedOwnedItems(
            Cart cart,
            List<UUID> selectedItemIds
    ) {

        if (selectedItemIds == null
                || selectedItemIds.isEmpty()
                || selectedItemIds.size() > MAX_CART_ITEMS) {

            throw new BusinessRuleException(
                    "Select between 1 and 50 cart items"
            );
        }

        Set<UUID> uniqueIds =
                new HashSet<>(selectedItemIds);

        if (uniqueIds.contains(null)
                || uniqueIds.size() != selectedItemIds.size()) {

            throw new BusinessRuleException(
                    "Invalid or duplicate cart item selection"
            );
        }

        List<CartItem> selectedItems =
                cartItemRepository
                        .findByCart_IdOrderByCreatedAtAsc(
                                cart.getId()
                        )
                        .stream()
                        .filter(item ->
                                uniqueIds.contains(item.getId())
                        )
                        .toList();

        if (selectedItems.size() != uniqueIds.size()) {

            throw new BusinessRuleException(
                    "One or more selected cart items are invalid. "
                            + "Please refresh your cart"
            );
        }

        return selectedItems;
    }

    // ==========================================
    // BUILD SELECTED ITEM RESPONSES
    // ==========================================

    @Transactional(
            readOnly = true,
            propagation = Propagation.MANDATORY
    )
    public List<CartItemResponse> buildSelectedItemResponses(
            Cart cart,
            List<UUID> selectedItemIds
    ) {

        List<CartItem> selectedItems =
                getSelectedOwnedItems(cart, selectedItemIds);

        List<CartItemResponse> responses =
                new ArrayList<>();

        for (CartItem item : selectedItems) {

            CartItemResponse response =
                    buildItemResponse(item);

            if (!response.isValid()
                    || response.getTotalPrice() == null
                    || response.getTotalPrice().signum() < 0) {

                throw new BusinessRuleException(
                        "One or more selected items are unavailable "
                                + "or invalid. Please review your cart"
                );
            }

            responses.add(response);
        }

        return responses;
    }

    // ==========================================
    // REMOVE SUCCESSFULLY ORDERED CART ITEMS
    // ==========================================

    @Transactional(propagation = Propagation.MANDATORY)
    public void removeSelectedCartItems(
            Cart cart,
            List<UUID> selectedItemIds
    ) {

        List<CartItem> selectedItems =
                getSelectedOwnedItems(cart, selectedItemIds);

        for (CartItem item : selectedItems) {

            cartItemCustomizationRepository
                    .deleteByCartItem_Id(item.getId());
        }

        cartItemCustomizationRepository.flush();

        cartItemRepository.deleteAll(selectedItems);

        cartItemRepository.flush();

        touchCart(cart);
    }

}