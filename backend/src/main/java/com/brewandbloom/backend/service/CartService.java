package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.response.CartResponse;

import java.util.UUID;

public interface CartService {

    CartResponse getCart(String email);

    CartResponse addItem(
            String email,
            CartItemRequest request
    );

    CartResponse updateItem(
            String email,
            UUID itemId,
            CartItemRequest request
    );

    CartResponse updateQuantity(
            String email,
            UUID itemId,
            CartQuantityRequest request
    );

    CartResponse removeItem(
            String email,
            UUID itemId
    );

    CartResponse clearCart(String email);
}