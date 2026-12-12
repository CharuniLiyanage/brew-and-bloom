package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CartItemRequest;
import com.brewandbloom.backend.dto.request.CartQuantityRequest;
import com.brewandbloom.backend.dto.response.CartResponse;
import com.brewandbloom.backend.service.CartService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartService cartService;


    // ==========================================
    // GET CART
    // ==========================================

    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            Principal principal
    ) {

        return ResponseEntity.ok(
                cartService.getCart(
                        principal.getName()
                )
        );
    }


    // ==========================================
    // ADD ITEM
    // ==========================================

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            Principal principal,
            @Valid @RequestBody CartItemRequest request
    ) {

        CartResponse response =
                cartService.addItem(
                        principal.getName(),
                        request
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // UPDATE ITEM
    // ==========================================

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateItem(
            Principal principal,
            @PathVariable UUID itemId,
            @Valid @RequestBody CartItemRequest request
    ) {

        return ResponseEntity.ok(
                cartService.updateItem(
                        principal.getName(),
                        itemId,
                        request
                )
        );
    }


    // ==========================================
    // UPDATE QUANTITY
    // ==========================================

    @PatchMapping("/items/{itemId}/quantity")
    public ResponseEntity<CartResponse> updateQuantity(
            Principal principal,
            @PathVariable UUID itemId,
            @Valid @RequestBody CartQuantityRequest request
    ) {

        return ResponseEntity.ok(
                cartService.updateQuantity(
                        principal.getName(),
                        itemId,
                        request
                )
        );
    }


    // ==========================================
    // REMOVE ITEM
    // ==========================================

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> removeItem(
            Principal principal,
            @PathVariable UUID itemId
    ) {

        return ResponseEntity.ok(
                cartService.removeItem(
                        principal.getName(),
                        itemId
                )
        );
    }


    // ==========================================
    // CLEAR CART
    // ==========================================

    @DeleteMapping
    public ResponseEntity<CartResponse> clearCart(
            Principal principal
    ) {

        return ResponseEntity.ok(
                cartService.clearCart(
                        principal.getName()
                )
        );
    }
}