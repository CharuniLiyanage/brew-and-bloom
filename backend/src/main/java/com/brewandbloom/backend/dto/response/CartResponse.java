package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class CartResponse {

    private UUID cartId;

    private List<CartItemResponse> items;

    private int itemCount;

    private long totalQuantity;

    private int invalidItemCount;

    private BigDecimal subtotal;

    private String currency;

    private boolean checkoutAllowed;

    private Instant createdAt;

    private Instant updatedAt;
}