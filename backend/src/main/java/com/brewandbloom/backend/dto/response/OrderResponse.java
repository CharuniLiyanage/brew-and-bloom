package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.OrderStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderResponse(

        UUID id,
        String orderNumber,
        UUID requestId,
        UUID tableSessionId,
        UUID tableId,
        String tableNumber,
        OrderStatus status,
        List<OrderItemResponse> items,
        int itemCount,
        long totalQuantity,
        BigDecimal subtotal,
        BigDecimal totalAmount,
        String currency,
        Instant createdAt,
        Instant updatedAt,
        Instant confirmedAt,
        Instant preparingAt,
        Instant readyAt,
        Instant servedAt,
        Instant completedAt,
        Instant cancelledAt,
        String cancellationReason

) {
}