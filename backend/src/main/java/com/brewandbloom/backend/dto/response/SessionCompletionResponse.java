package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.PaymentMethod;
import com.brewandbloom.backend.enums.TableSessionStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record SessionCompletionResponse(

        UUID sessionId,

        TableSessionStatus sessionStatus,

        UUID billId,

        String billNumber,

        boolean paymentSuccessful,

        BigDecimal subtotal,

        BigDecimal serviceCharge,

        BigDecimal totalAmount,

        BigDecimal paidAmount,

        String currency,

        PaymentMethod paymentMethod,

        Instant paidAt,

        boolean reviewSubmitted,

        boolean reviewAllowed

) {
}