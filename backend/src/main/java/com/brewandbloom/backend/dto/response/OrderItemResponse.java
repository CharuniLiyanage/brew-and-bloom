package com.brewandbloom.backend.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record OrderItemResponse(

        UUID id,
        UUID productId,
        String productName,
        String productImageUrl,
        UUID productSizeId,
        String sizeName,
        BigDecimal basePrice,
        BigDecimal customizationTotal,
        BigDecimal unitPrice,
        int quantity,
        BigDecimal totalPrice,
        String specialInstructions,
        List<OrderCustomizationResponse> selectedCustomizations

) {
}