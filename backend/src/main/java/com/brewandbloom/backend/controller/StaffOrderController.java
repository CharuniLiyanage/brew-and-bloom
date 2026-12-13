package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CancelOrderRequest;
import com.brewandbloom.backend.dto.request.UpdateOrderStatusRequest;
import com.brewandbloom.backend.dto.response.OrderResponse;
import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.service.StaffOrderService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/staff/orders")
@RequiredArgsConstructor
@PreAuthorize(
        "hasAnyRole('ADMIN', 'CASHIER', 'BARISTA', 'WAITER')"
)
public class StaffOrderController {

    private final StaffOrderService staffOrderService;

    // ==========================================
    // GET ALL ORDERS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getOrders(
            @RequestParam(required = false)
            OrderStatus status
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffOrderService.getOrders(status)
                );
    }

    // ==========================================
    // GET ORDER DETAILS
    // ==========================================

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable UUID orderId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffOrderService.getOrder(orderId)
                );
    }

    // ==========================================
    // UPDATE ORDER STATUS
    // ==========================================

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable UUID orderId,
            @Valid @RequestBody
            UpdateOrderStatusRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffOrderService.updateStatus(
                                orderId,
                                request
                        )
                );
    }

    // ==========================================
    // CANCEL ORDER
    // ==========================================

    @PatchMapping("/{orderId}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable UUID orderId,
            @Valid @RequestBody
            CancelOrderRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffOrderService.cancelOrder(
                                orderId,
                                request
                        )
                );
    }
}