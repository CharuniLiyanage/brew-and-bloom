package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CustomizationOptionRequest {

    @NotBlank(message = "Option name is required")
    @Size(max = 100)
    private String name;

    @Size(max = 2000)
    private String description;

    @NotNull
    @DecimalMin(value = "0.00")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal additionalPrice = BigDecimal.ZERO;

    @Size(max = 2048)
    private String imageUrl;

    @NotNull
    private Boolean defaultOption = false;

    @NotNull
    private Boolean available = true;

    @NotNull
    private Boolean active = true;

    @NotNull
    @Min(value = 0)
    private Integer displayOrder = 0;
}