package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.PlaceOrderRequest;
import com.brewandbloom.backend.dto.response.OrderResponse;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.KioskOrderService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskOrderController {

    private final KioskOrderService kioskOrderService;

    // ==========================================
    // PLACE ORDER
    // ==========================================

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @Valid @RequestBody PlaceOrderRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskOrderService.placeOrder(
                                principal,
                                sessionId,
                                request
                        )
                );
    }

    // ==========================================
    // GET SESSION ORDERS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getOrders(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskOrderService.getOrders(
                                principal,
                                sessionId
                        )
                );
    }

    // ==========================================
    // GET ORDER DETAILS
    // ==========================================

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @PathVariable UUID orderId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskOrderService.getOrder(
                                principal,
                                sessionId,
                                orderId
                        )
                );
    }
}