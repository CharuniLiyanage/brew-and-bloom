package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.PlaceOrderRequest;
import com.brewandbloom.backend.dto.response.*;
import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.*;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.*;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.KioskOrderService;
import com.brewandbloom.backend.service.OrderResponseMapper;

import com.brewandbloom.backend.service.inventory.InventoryOrderService;
import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class KioskOrderServiceImpl implements KioskOrderService {

    private final CafeTableRepository tableRepository;
    private final TableDeviceRepository deviceRepository;
    private final TableSessionRepository sessionRepository;

    private final CartRepository cartRepository;
    private final CartServiceImpl cartOperations;

    private final InventoryOrderService inventoryOrderService;
    private final OrderRepository orderRepository;
    private final OrderResponseMapper orderResponseMapper;
    private final OrderItemRepository orderItemRepository;

    private final OrderItemCustomizationRepository
            orderCustomizationRepository;

    private final ProductRepository productRepository;
    private final ProductSizeRepository productSizeRepository;

    private final CustomizationOptionRepository
            customizationOptionRepository;

    private static final ZoneId CAFE_ZONE =
            ZoneId.of("Asia/Colombo");

    private static final EnumSet<TableSessionStatus>
            OPEN_STATUSES = EnumSet.of(
            TableSessionStatus.ACTIVE,
            TableSessionStatus.BILL_REQUESTED
    );

    // ==========================================
    // PLACE ORDER
    // ==========================================

    @Override
    public OrderResponse placeOrder(
            DevicePrincipal principal,
            UUID sessionId,
            PlaceOrderRequest request
    ) {

        TableSession session = lockSession(
                principal,
                sessionId
        );

        // Return existing order for a repeated request.

        Optional<Order> existingOrder =
                orderRepository
                        .findByTableSession_IdAndRequestId(
                                session.getId(),
                                request.requestId()
                        );

        if (existingOrder.isPresent()) {

            return orderResponseMapper.mapOrder(
                    existingOrder.get()
            );
        }

        // Only active sessions can place new orders.

        if (session.getStatus()
                != TableSessionStatus.ACTIVE) {

            throw new BusinessRuleException(
                    "This session no longer accepts orders"
            );
        }

        // Lock the current session cart.

        Cart cart = cartRepository
                .findBySessionIdForUpdate(session.getId())
                .orElseThrow(() ->
                        new BusinessRuleException(
                                "Your cart is empty"
                        )
                );

        // Prevent checkout using an outdated cart.

        if (!cart.getId().equals(request.cartId())
                || !Objects.equals(
                        cart.getUpdatedAt(),
                        request.cartUpdatedAt()
                )) {

            throw new BusinessRuleException(
                    "Your cart has changed. Please refresh "
                            + "and review your order"
            );
        }

        // Validate selected item ownership and prices.

        List<CartItemResponse> selectedItems =
                cartOperations.buildSelectedItemResponses(
                        cart,
                        request.selectedCartItemIds()
                );

        // Calculate the selected total on the server.

        BigDecimal subtotal = selectedItems.stream()
                .map(CartItemResponse::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal maxAmount =
                new BigDecimal("99999999999999999.99");

        if (subtotal.signum() < 0
                || subtotal.compareTo(maxAmount) > 0) {

            throw new BusinessRuleException(
                    "Invalid order total"
            );
        }

        // Customer must review changed prices.

        if (request.expectedTotal() == null
                || subtotal.compareTo(
                        request.expectedTotal()
                ) != 0) {

            throw new BusinessRuleException(
                    "Menu prices have changed. Please refresh "
                            + "your cart and review the new total"
            );
        }

        // Create order header.

        Order order = new Order();

        order.setOrderNumber(generateOrderNumber());
        order.setRequestId(request.requestId());
        order.setTableSession(session);
        order.setStatus(OrderStatus.PENDING);
        order.setSubtotal(subtotal);
        order.setTotalAmount(subtotal);
        order.setCurrency("LKR");

        Order savedOrder =
                orderRepository.saveAndFlush(order);

        // Save only selected item snapshots.

        for (CartItemResponse cartItem : selectedItems) {

            saveOrderItem(savedOrder, cartItem);
        }

        // Flush order data before removing cart items.

        orderCustomizationRepository.flush();
        orderItemRepository.flush();
        inventoryOrderService.deductForOrder(savedOrder);

        // Remove ordered items only.
        // Unselected items remain in the cart.

        cartOperations.removeSelectedCartItems(
                cart,
                request.selectedCartItemIds()
        );

        return orderResponseMapper.mapOrder(savedOrder);
    }

    // ==========================================
    // SAVE ORDER ITEM SNAPSHOT
    // ==========================================

    private void saveOrderItem(
            Order order,
            CartItemResponse cartItem
    ) {

        OrderItem item = new OrderItem();

        item.setOrder(order);

        item.setProduct(
                productRepository.getReferenceById(
                        cartItem.getProductId()
                )
        );

        if (cartItem.getProductSizeId() != null) {

            item.setProductSize(
                    productSizeRepository.getReferenceById(
                            cartItem.getProductSizeId()
                    )
            );
        }

        item.setProductName(
                cartItem.getProductName()
        );

        item.setProductImageUrl(
                cartItem.getProductImageUrl()
        );

        item.setSizeName(
                cartItem.getSizeName()
        );

        item.setBasePrice(
                cartItem.getBasePrice()
        );

        item.setCustomizationTotal(
                cartItem.getCustomizationTotal()
        );

        item.setUnitPrice(
                cartItem.getUnitPrice()
        );

        item.setQuantity(
                cartItem.getQuantity()
        );

        item.setTotalPrice(
                cartItem.getTotalPrice()
        );

        item.setSpecialInstructions(
                cartItem.getSpecialInstructions()
        );

        OrderItem savedItem =
                orderItemRepository.saveAndFlush(item);

        saveCustomizations(
                savedItem,
                cartItem.getSelectedCustomizations()
        );
    }

    // ==========================================
    // SAVE CUSTOMIZATION SNAPSHOTS
    // ==========================================

    private void saveCustomizations(
            OrderItem item,
            List<SelectedCustomizationResponse> options
    ) {

        if (options == null || options.isEmpty()) {
            return;
        }

        List<OrderItemCustomization> customizations =
                new ArrayList<>();

        for (SelectedCustomizationResponse option :
                options) {

            OrderItemCustomization customization =
                    new OrderItemCustomization();

            customization.setOrderItem(item);

            customization.setCustomizationOption(
                    customizationOptionRepository
                            .getReferenceById(
                                    option.getOptionId()
                            )
            );

            customization.setGroupId(
                    option.getGroupId()
            );

            customization.setGroupName(
                    option.getGroupName()
            );

            customization.setOptionName(
                    option.getOptionName()
            );

            customization.setImageUrl(
                    option.getImageUrl()
            );

            customization.setAdditionalPrice(
                    option.getAdditionalPrice()
            );

            customizations.add(customization);
        }

        orderCustomizationRepository
                .saveAllAndFlush(customizations);
    }

    // ==========================================
    // GET CURRENT SESSION ORDERS
    // ==========================================

    @Override
    public List<OrderResponse> getOrders(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session = lockSession(
                principal,
                sessionId
        );

        return orderRepository
                .findByTableSession_IdOrderByCreatedAtDesc(
                        session.getId()
                )
                .stream()
                .map(orderResponseMapper::mapOrder)
                .toList();
    }

    // ==========================================
    // GET ORDER DETAILS
    // ==========================================

    @Override
    public OrderResponse getOrder(
            DevicePrincipal principal,
            UUID sessionId,
            UUID orderId
    ) {

        TableSession session = lockSession(
                principal,
                sessionId
        );

        Order order = orderRepository
                .findById(orderId)
                .filter(existing ->
                        existing.getTableSession()
                                .getId()
                                .equals(session.getId())
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order not found"
                        )
                );

        return orderResponseMapper.mapOrder(order);
    }

    // ==========================================
    // SESSION SECURITY
    // Lock order:
    // Table -> Device -> Session -> Cart
    // ==========================================

    private TableSession lockSession(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        if (principal == null) {

            throw new BadCredentialsException(
                    "Device authentication required"
            );
        }

        CafeTable table = tableRepository
                .findByIdForUpdate(principal.tableId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        TableDevice device = deviceRepository
                .findByIdForUpdate(principal.deviceId())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device not registered"
                        )
                );

        if (device.getStatus()
                != TableDeviceStatus.ACTIVE
                || !device.getTable().getId()
                .equals(table.getId())) {

            throw new BadCredentialsException(
                    "Invalid device assignment"
            );
        }

        if (!table.isActive()
                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            throw new BusinessRuleException(
                    "This table is currently unavailable"
            );
        }

        TableSession session = sessionRepository
                .findOpenSessionForUpdate(
                        table.getId(),
                        OPEN_STATUSES
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No open table session found"
                        )
                );

        if (!session.getId().equals(sessionId)
                || !session.getDevice().getId()
                .equals(device.getId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        return session;
    }

    // ==========================================
    // ORDER NUMBER GENERATION
    // ==========================================

    private String generateOrderNumber() {

        String date = LocalDate.now(CAFE_ZONE)
                .format(DateTimeFormatter.BASIC_ISO_DATE);

        return "ORD-" + date + "-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);
    }

}
