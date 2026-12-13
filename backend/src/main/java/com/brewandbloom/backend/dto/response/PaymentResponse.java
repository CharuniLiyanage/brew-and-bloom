package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.PaymentMethod;
import com.brewandbloom.backend.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PaymentResponse(

        UUID id,

        String paymentNumber,

        UUID requestId,

        UUID billId,

        String billNumber,

        PaymentMethod paymentMethod,

        PaymentStatus status,

        BigDecimal amount,

        String currency,

        BigDecimal receivedAmount,

        BigDecimal changeAmount,

        String transactionReference,

        UUID confirmedById,

        String confirmedByName,

        Instant confirmedAt,

        String failureReason,

        Instant createdAt,

        Instant updatedAt

) {
}