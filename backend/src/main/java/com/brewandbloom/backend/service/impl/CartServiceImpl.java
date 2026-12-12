package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.CartItemResponse;
import com.brewandbloom.backend.dto.response.CartResponse;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;

import com.brewandbloom.backend.entity.Cart;
import com.brewandbloom.backend.entity.CartItem;
import com.brewandbloom.backend.entity.CartItemCustomization;
import com.brewandbloom.backend.entity.Product;
import com.brewandbloom.backend.entity.ProductSize;
import com.brewandbloom.backend.entity.User;

import com.brewandbloom.backend.enums.Role;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CartRepository;
import com.brewandbloom.backend.repository.CartItemRepository;
import com.brewandbloom.backend.repository.CartItemCustomizationRepository;
import com.brewandbloom.backend.repository.CartUserLockRepository;
import com.brewandbloom.backend.repository.ProductRepository;
import com.brewandbloom.backend.repository.ProductSizeRepository;
import com.brewandbloom.backend.repository.CustomizationOptionRepository;
import com.brewandbloom.backend.repository.UserRepository;

import com.brewandbloom.backend.service.CartService;
import com.brewandbloom.backend.service.PriceCalculationService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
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
    // GET CART
    // ==========================================

    @Override
    public CartResponse getCart(String email) {

        User user = getCustomer(email);

        return cartRepository.findByUser_Id(user.getId())
                .map(this::buildCartResponse)
                .orElseGet(this::buildEmptyCartResponse);
    }


    // ==========================================
    // ADD ITEM
    // ==========================================

    @Override
    @Transactional
    public CartResponse addItem(
            String email,
            CartItemRequest request
    ) {

        Cart cart = getOrCreateCartForUpdate(email);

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


    // ==========================================
    // UPDATE ITEM CONFIGURATION
    // ==========================================

    @Override
    @Transactional
    public CartResponse updateItem(
            String email,
            UUID itemId,
            CartItemRequest request
    ) {

        Cart cart = getExistingCartForUpdate(email);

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


    // ==========================================
    // UPDATE QUANTITY
    // ==========================================

    @Override
    @Transactional
    public CartResponse updateQuantity(
            String email,
            UUID itemId,
            CartQuantityRequest request
    ) {

        Cart cart = getExistingCartForUpdate(email);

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


    // ==========================================
    // REMOVE ITEM
    // ==========================================

    @Override
    @Transactional
    public CartResponse removeItem(
            String email,
            UUID itemId
    ) {

        Cart cart = getExistingCartForUpdate(email);

        CartItem item = getOwnedItem(cart, itemId);

        cartItemCustomizationRepository
                .deleteByCartItem_Id(item.getId());

        cartItemCustomizationRepository.flush();

        cartItemRepository.delete(item);

        cartItemRepository.flush();

        touchCart(cart);

        return buildCartResponse(cart);
    }


    // ==========================================
    // CLEAR CART
    // ==========================================

    @Override
    @Transactional
    public CartResponse clearCart(String email) {

        User user = getLockedCustomer(email);

        Cart cart = cartRepository
                .findByUserIdForUpdate(user.getId())
                .orElse(null);

        if (cart == null) {
            return buildEmptyCartResponse();
        }

        cartItemCustomizationRepository
                .deleteByCartItem_Cart_Id(cart.getId());

        cartItemCustomizationRepository.flush();

        List<CartItem> items = cartItemRepository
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
    // CART MANAGEMENT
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
                .findByIdAndCart_Id(
                        itemId,
                        cart.getId()
                )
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
    // PRICE & CONFIGURATION VALIDATION
    // ==========================================

    private PriceCalculationResponse validateConfiguration(
            CartItemRequest request
    ) {

        PriceCalculationRequest priceRequest =
                createPriceRequest(
                        request.getProductId(),
                        request.getProductSizeId(),
                        request.getCustomizationOptionIds(),
                        request.getQuantity()
                );

        return priceCalculationService
                .calculatePrice(priceRequest);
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
    // CART ITEM RESPONSE
    // ==========================================

    private CartItemResponse buildItemResponse(
            CartItem item
    ) {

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

            PriceCalculationRequest request =
                    createPriceRequest(
                            product.getId(),
                            getProductSizeId(item),
                            optionIds,
                            item.getQuantity()
                    );

            PriceCalculationResponse price =
                    priceCalculationService
                            .calculatePrice(request);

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
                    .validationMessage(
                            exception.getMessage()
                    )
                    .build();
        }
    }


    // ==========================================
    // CART RESPONSE
    // ==========================================

    private CartResponse buildCartResponse(Cart cart) {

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

        boolean checkoutAllowed =
                !items.isEmpty()
                        && invalidItemCount == 0;

        return CartResponse.builder()
                .cartId(cart.getId())
                .items(items)
                .itemCount(items.size())
                .totalQuantity(totalQuantity)
                .invalidItemCount(invalidItemCount)
                .subtotal(subtotal)
                .currency("LKR")
                .checkoutAllowed(checkoutAllowed)
                .createdAt(cart.getCreatedAt())
                .updatedAt(cart.getUpdatedAt())
                .build();
    }

    private CartResponse buildEmptyCartResponse() {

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
}