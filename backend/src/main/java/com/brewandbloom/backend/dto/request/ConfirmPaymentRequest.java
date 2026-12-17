package com.brewandbloom.backend.dto.request;

import com.brewandbloom.backend.enums.PaymentMethod;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record ConfirmPaymentRequest(

        @NotNull
        UUID requestId,

        @NotNull
        PaymentMethod paymentMethod,

        @NotNull
        @DecimalMin("0.00")
        @Digits(integer = 17, fraction = 2)
        BigDecimal expectedAmount,

        @DecimalMin("0.00")
        @Digits(integer = 17, fraction = 2)
        BigDecimal receivedAmount,

        @Size(max = 100)
        String transactionReference

) {
}