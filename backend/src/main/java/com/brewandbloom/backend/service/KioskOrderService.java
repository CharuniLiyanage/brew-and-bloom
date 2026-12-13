package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.PlaceOrderRequest;
import com.brewandbloom.backend.dto.response.OrderResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.List;
import java.util.UUID;

public interface KioskOrderService {

    OrderResponse placeOrder(
            DevicePrincipal principal,
            UUID sessionId,
            PlaceOrderRequest request
    );

    List<OrderResponse> getOrders(
            DevicePrincipal principal,
            UUID sessionId
    );

    OrderResponse getOrder(
            DevicePrincipal principal,
            UUID sessionId,
            UUID orderId
    );
}