package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class CartItemRequest {

    @NotNull(message = "Product ID is required")
    private UUID productId;

    private UUID productSizeId;

    @NotNull(message = "Customization options are required")
    @Size(
            max = 50,
            message = "Maximum 50 customization options are allowed"
    )
    private List<@NotNull UUID> customizationOptionIds =
            new ArrayList<>();

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Minimum quantity is 1")
    @Max(value = 20, message = "Maximum quantity is 20")
    private Integer quantity = 1;

    @Size(
            max = 500,
            message = "Special instructions cannot exceed 500 characters"
    )
    private String specialInstructions;
}