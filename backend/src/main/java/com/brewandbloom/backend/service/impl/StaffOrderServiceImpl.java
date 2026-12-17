package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CancelOrderRequest;
import com.brewandbloom.backend.dto.request.UpdateOrderStatusRequest;
import com.brewandbloom.backend.dto.response.OrderResponse;

import com.brewandbloom.backend.entity.Order;
import com.brewandbloom.backend.entity.TableSession;

import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.OrderRepository;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;

import com.brewandbloom.backend.service.StaffOrderService;
import com.brewandbloom.backend.service.OrderResponseMapper;

import com.brewandbloom.backend.service.inventory.InventoryOrderService;
import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
@PreAuthorize(
        "hasAnyRole('ADMIN', 'CASHIER', 'BARISTA', 'WAITER')"
)
public class StaffOrderServiceImpl
        implements StaffOrderService {

    private final InventoryOrderService inventoryOrderService;
    private final OrderRepository orderRepository;

    private final CafeTableRepository tableRepository;

    private final TableSessionRepository sessionRepository;

    private final TableDeviceRepository deviceRepository;

    private final OrderResponseMapper orderResponseMapper;

    // ==========================================
    // GET ORDERS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getOrders(
            OrderStatus status
    ) {

        List<Order> orders;

        if (status == null) {

            orders = orderRepository
                    .findAllByOrderByCreatedAtDesc();

        } else {

            orders = orderRepository
                    .findByStatusOrderByCreatedAtAsc(status);
        }

        return orders.stream()
                .map(orderResponseMapper::mapOrder)
                .toList();
    }

    // ==========================================
    // GET ORDER DETAILS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrder(
            UUID orderId
    ) {

        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order not found"
                        )
                );

        return orderResponseMapper.mapOrder(order);
    }

    // ==========================================
    // UPDATE ORDER STATUS
    // ==========================================

    @Override
    public OrderResponse updateStatus(
            UUID orderId,
            UpdateOrderStatusRequest request
    ) {

        OrderStatus targetStatus = request.status();

        validateStatusPermission(targetStatus);

        Order order = lockOrder(orderId);

        TableSession session = order.getTableSession();

        if (session.getStatus()
                != TableSessionStatus.ACTIVE
                && session.getStatus()
                != TableSessionStatus.BILL_REQUESTED) {

            throw new BusinessRuleException(
                    "This table session is no longer open"
            );
        }

        OrderStatus currentStatus = order.getStatus();

        // Allow safe retry of the same status.

        if (currentStatus == targetStatus) {

            return orderResponseMapper.mapOrder(order);
        }

        validateTransition(
                currentStatus,
                targetStatus
        );

        Instant now = Instant.now();

        switch (targetStatus) {

            case CONFIRMED ->
                    order.setConfirmedAt(now);

            case PREPARING ->
                    order.setPreparingAt(now);

            case READY ->
                    order.setReadyAt(now);

            case SERVED ->
                    order.setServedAt(now);

            default -> throw new BusinessRuleException(
                    "Unsupported order status"
            );
        }

        order.setStatus(targetStatus);

        Order updatedOrder =
                orderRepository.saveAndFlush(order);

        return orderResponseMapper.mapOrder(updatedOrder);
    }

    // ==========================================
    // CANCEL ORDER
    // ==========================================

    @Override
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public OrderResponse cancelOrder(
            UUID orderId,
            CancelOrderRequest request
    ) {

        requireRole("CASHIER");

        String reason = request.reason();

        if (reason == null
                || reason.isBlank()
                || reason.length() > 500) {

            throw new BusinessRuleException(
                    "A valid cancellation reason is required"
            );
        }

        reason = reason.strip();

        Order order = lockOrder(orderId);

        if (order.getStatus() == OrderStatus.CANCELLED) {

            if (!reason.equals(
                    order.getCancellationReason()
            )) {

                throw new BusinessRuleException(
                        "This order has already been cancelled"
                );
            }

            return orderResponseMapper.mapOrder(order);
        }

        if (order.getTableSession().getStatus()
                != TableSessionStatus.ACTIVE) {

            throw new BusinessRuleException(
                    "Orders cannot be cancelled after "
                            + "the bill has been requested "
                            + "or the session has ended"
            );
        }

        if (order.getStatus() != OrderStatus.PENDING
                && order.getStatus()
                != OrderStatus.CONFIRMED) {

            throw new BusinessRuleException(
                    "Only pending or confirmed orders "
                            + "can be cancelled"
            );
        }

        inventoryOrderService.restoreForCancelledOrder(order);
        order.setStatus(OrderStatus.CANCELLED);

        order.setCancellationReason(reason);

        order.setCancelledAt(Instant.now());

        Order cancelledOrder =
                orderRepository.saveAndFlush(order);

        return orderResponseMapper.mapOrder(cancelledOrder);
    }

    // ==========================================
    // STATUS TRANSITION VALIDATION
    // ==========================================

    private void validateTransition(
            OrderStatus currentStatus,
            OrderStatus targetStatus
    ) {

        boolean valid = switch (currentStatus) {

            case PENDING ->
                    targetStatus == OrderStatus.CONFIRMED;

            case CONFIRMED ->
                    targetStatus == OrderStatus.PREPARING;

            case PREPARING ->
                    targetStatus == OrderStatus.READY;

            case READY ->
                    targetStatus == OrderStatus.SERVED;

            case SERVED, COMPLETED, CANCELLED ->
                    false;
        };

        if (!valid) {

            throw new BusinessRuleException(
                    "Invalid order status transition: "
                            + currentStatus
                            + " to "
                            + targetStatus
            );
        }
    }

    // ==========================================
    // ROLE-BASED STATUS PERMISSIONS
    // ==========================================

    private void validateStatusPermission(
            OrderStatus status
    ) {

        if (status == null) {
            throw new BusinessRuleException(
                    "Order status is required"
            );
        }

        switch (status) {

            case CONFIRMED, PREPARING, READY, SERVED -> {
                // All authorized staff roles can manage
                // the normal order lifecycle.
            }

            case PENDING ->
                    throw new BusinessRuleException(
                            "An order cannot be moved back to pending"
                    );

            case CANCELLED ->
                    throw new BusinessRuleException(
                            "Use the order cancellation endpoint"
                    );

            case COMPLETED ->
                    throw new BusinessRuleException(
                            "Orders are completed automatically "
                                    + "after payment confirmation"
                    );
        }
    }

private void requireRole(String role) {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new AccessDeniedException(
                    "Authentication required"
            );
        }

        boolean authorized = authentication
                .getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_ADMIN")
                                || authority.getAuthority()
                                .equals("ROLE_" + role)
                );

        if (!authorized) {

            throw new AccessDeniedException(
                    "You do not have permission "
                            + "to perform this action"
            );
        }
    }

    // ==========================================
    // TRANSACTION LOCKING
    //
    // Table -> Device -> Session -> Order
    // ==========================================

    private Order lockOrder(UUID orderId) {

        // Read immutable ownership identifiers without
        // loading a potentially stale Order entity.

        List<UUID> sessionIds =
                orderRepository.findSessionIdsByOrderId(
                        orderId
                );

        if (sessionIds.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Order not found"
            );
        }

        UUID sessionId = sessionIds.getFirst();

        List<UUID> tableIds =
                sessionRepository.findTableIdsBySessionId(
                        sessionId
                );

        List<UUID> deviceIds =
                sessionRepository.findDeviceIdsBySessionId(
                        sessionId
                );

        if (tableIds.isEmpty() || deviceIds.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Order session not found"
            );
        }

        tableRepository
                .findByIdForUpdate(tableIds.getFirst())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        deviceRepository
                .findByIdForUpdate(deviceIds.getFirst())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table device not found"
                        )
                );

        TableSession session = sessionRepository
                .findByIdForUpdate(sessionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table session not found"
                        )
                );

        Order order = orderRepository
                .findByIdForUpdate(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Order not found"
                        )
                );

        if (!order.getTableSession().getId()
                .equals(session.getId())
                || !session.getTable().getId()
                .equals(tableIds.getFirst())
                || !session.getDevice().getId()
                .equals(deviceIds.getFirst())) {

            throw new BusinessRuleException(
                    "Order session ownership mismatch"
            );
        }

        return order;
    }
}