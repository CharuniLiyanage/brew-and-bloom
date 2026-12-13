package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.BillStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BillResponse(

        UUID id,

        String billNumber,

        UUID tableSessionId,

        String sessionNumber,

        UUID tableId,

        String tableNumber,

        TableSessionStatus sessionStatus,

        BillStatus status,

        List<OrderResponse> orders,

        int orderCount,

        long totalQuantity,

        BigDecimal subtotal,

        BigDecimal serviceCharge,

        BigDecimal serviceChargeRate,

        BigDecimal totalAmount,

        BigDecimal paidAmount,

        BigDecimal balanceDue,

        String currency,

        Instant createdAt,

        Instant updatedAt,

        Instant paidAt,

        Instant cancelledAt

) {
}