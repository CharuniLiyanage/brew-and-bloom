package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CancelOrderRequest;
import com.brewandbloom.backend.dto.request.UpdateOrderStatusRequest;
import com.brewandbloom.backend.dto.response.OrderResponse;
import com.brewandbloom.backend.enums.OrderStatus;

import java.util.List;
import java.util.UUID;

public interface StaffOrderService {

    List<OrderResponse> getOrders(
            OrderStatus status
    );

    OrderResponse getOrder(
            UUID orderId
    );

    OrderResponse updateStatus(
            UUID orderId,
            UpdateOrderStatusRequest request
    );

    OrderResponse cancelOrder(
            UUID orderId,
            CancelOrderRequest request
    );
}