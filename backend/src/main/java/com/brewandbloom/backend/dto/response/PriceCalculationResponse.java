package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class PriceCalculationResponse {

    private UUID productId;

    private String productName;

    private String productImageUrl;

    private UUID productSizeId;

    private String sizeName;

    private BigDecimal basePrice;

    private BigDecimal customizationTotal;

    private BigDecimal unitPrice;

    private Integer quantity;

    private BigDecimal totalPrice;

    private String currency;

    private List<SelectedCustomizationResponse>
            selectedCustomizations;
}