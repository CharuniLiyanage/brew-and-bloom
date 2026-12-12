package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
public class ProductRequest {

    @NotNull(message = "Category is required")
    private UUID categoryId;

    @NotBlank(message = "Product name is required")
    @Size(max = 150)
    private String name;

    @Size(max = 3000)
    private String description;

    @NotNull(message = "Base price is required")
    @DecimalMin(value = "0.00")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal basePrice;

    @Size(max = 2048)
    private String imageUrl;

    @NotNull
    private Boolean available = true;

    @NotNull
    private Boolean featured = false;

    @NotNull
    private Boolean active = true;
}