package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PlaceOrderRequest(

        @NotNull(message = "Request ID is required")
        UUID requestId,

        @NotNull(message = "Cart ID is required")
        UUID cartId,

        @NotNull(message = "Cart update time is required")
        Instant cartUpdatedAt,

        @NotNull(message = "Expected total is required")
        @DecimalMin("0.00")
        @Digits(integer = 17, fraction = 2)
        BigDecimal expectedTotal

) {
}