package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class CartItemResponse {

    private UUID id;

    private UUID productId;

    private String productName;

    private String productSlug;

    private String productImageUrl;

    private UUID productSizeId;

    private String sizeName;

    private BigDecimal basePrice;

    private BigDecimal customizationTotal;

    private BigDecimal unitPrice;

    private int quantity;

    private BigDecimal totalPrice;

    private String specialInstructions;

    private List<UUID> customizationOptionIds;

    private List<SelectedCustomizationResponse> selectedCustomizations;

    private boolean valid;

    private String validationMessage;

    private Instant createdAt;

    private Instant updatedAt;
}