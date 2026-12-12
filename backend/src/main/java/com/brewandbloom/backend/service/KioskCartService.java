package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.response.CartResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.UUID;

public interface KioskCartService {

    CartResponse getCart(
            DevicePrincipal principal,
            UUID sessionId
    );

    CartResponse addItem(
            DevicePrincipal principal,
            UUID sessionId,
            CartItemRequest request
    );

    CartResponse updateItem(
            DevicePrincipal principal,
            UUID sessionId,
            UUID itemId,
            CartItemRequest request
    );

    CartResponse updateQuantity(
            DevicePrincipal principal,
            UUID sessionId,
            UUID itemId,
            CartQuantityRequest request
    );

    CartResponse removeItem(
            DevicePrincipal principal,
            UUID sessionId,
            UUID itemId
    );

    CartResponse clearCart(
            DevicePrincipal principal,
            UUID sessionId
    );
}