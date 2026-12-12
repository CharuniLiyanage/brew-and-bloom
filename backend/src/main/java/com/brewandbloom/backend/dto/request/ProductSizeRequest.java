package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ProductSizeRequest {

    @NotBlank(message = "Size name is required")
    @Size(max = 50)
    private String name;

    @Positive(message = "Volume must be positive")
    private Integer volumeMl;

    @NotNull(message = "Size price is required")
    @DecimalMin(value = "0.00")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal price;

    @NotNull
    private Boolean defaultSize = false;

    @NotNull
    private Boolean available = true;

    @NotNull
    @Min(value = 0)
    private Integer displayOrder = 0;
}