package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.response.CartResponse;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.KioskCartService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskCartController {

    private final KioskCartService kioskCartService;

    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskCartService.getCart(
                                principal,
                                sessionId
                        )
                );
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @Valid @RequestBody CartItemRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskCartService.addItem(
                                principal,
                                sessionId,
                                request
                        )
                );
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateItem(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @PathVariable UUID itemId,
            @Valid @RequestBody CartItemRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskCartService.updateItem(
                                principal,
                                sessionId,
                                itemId,
                                request
                        )
                );
    }

    @PatchMapping("/items/{itemId}/quantity")
    public ResponseEntity<CartResponse> updateQuantity(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @PathVariable UUID itemId,
            @Valid @RequestBody CartQuantityRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskCartService.updateQuantity(
                                principal,
                                sessionId,
                                itemId,
                                request
                        )
                );
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> removeItem(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @PathVariable UUID itemId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskCartService.removeItem(
                                principal,
                                sessionId,
                                itemId
                        )
                );
    }

    @DeleteMapping
    public ResponseEntity<CartResponse> clearCart(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskCartService.clearCart(
                                principal,
                                sessionId
                        )
                );
    }
}