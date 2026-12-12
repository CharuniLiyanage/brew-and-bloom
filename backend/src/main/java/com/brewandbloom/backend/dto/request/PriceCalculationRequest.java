package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class PriceCalculationRequest {

    @NotNull(message = "Product ID is required")
    private UUID productId;

    private UUID productSizeId;

    @NotNull(message = "Customization options are required")
    @Size(
            max = 50,
            message = "Too many customization options"
    )
    private List<@NotNull UUID> customizationOptionIds =
            new ArrayList<>();

    @NotNull(message = "Quantity is required")
    @Min(
            value = 1,
            message = "Quantity must be at least 1"
    )
    @Max(
            value = 20,
            message = "Quantity cannot exceed 20"
    )
    private Integer quantity = 1;
}