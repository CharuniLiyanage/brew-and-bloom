package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PlaceOrderRequest(

        @NotNull(message = "Request ID is required")
        UUID requestId,

        @NotNull(message = "Cart ID is required")
        UUID cartId,

        @NotNull(message = "Cart update time is required")
        Instant cartUpdatedAt,

        @NotEmpty(message = "Select at least one cart item")
        @Size(
                max = 50,
                message = "Cannot order more than 50 cart items"
        )
        List<@NotNull UUID> selectedCartItemIds,

        @NotNull(message = "Expected total is required")
        @DecimalMin("0.00")
        @Digits(integer = 17, fraction = 2)
        BigDecimal expectedTotal

) {
}