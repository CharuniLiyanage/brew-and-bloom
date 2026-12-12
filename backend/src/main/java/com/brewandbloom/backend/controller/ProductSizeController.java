package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.ProductSizeRequest;
import com.brewandbloom.backend.dto.response.ProductSizeResponse;
import com.brewandbloom.backend.service.ProductSizeService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/products/{productId}/sizes")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ProductSizeController {

    private final ProductSizeService productSizeService;

    @PostMapping
    public ResponseEntity<ProductSizeResponse> createSize(
            @PathVariable UUID productId,
            @Valid @RequestBody ProductSizeRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productSizeService.createSize(
                        productId, request
                ));
    }

    @PutMapping("/{sizeId}")
    public ResponseEntity<ProductSizeResponse> updateSize(
            @PathVariable UUID productId,
            @PathVariable UUID sizeId,
            @Valid @RequestBody ProductSizeRequest request
    ) {
        return ResponseEntity.ok(
                productSizeService.updateSize(
                        productId, sizeId, request
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<ProductSizeResponse>> getAllSizes(
            @PathVariable UUID productId
    ) {
        return ResponseEntity.ok(
                productSizeService.getAllSizes(productId)
        );
    }

    @GetMapping("/{sizeId}")
    public ResponseEntity<ProductSizeResponse> getSizeById(
            @PathVariable UUID productId,
            @PathVariable UUID sizeId
    ) {
        return ResponseEntity.ok(
                productSizeService.getSizeById(productId, sizeId)
        );
    }

    @PatchMapping("/{sizeId}/default")
    public ResponseEntity<ProductSizeResponse> setDefaultSize(
            @PathVariable UUID productId,
            @PathVariable UUID sizeId
    ) {
        return ResponseEntity.ok(
                productSizeService.setDefaultSize(
                        productId, sizeId
                )
        );
    }

    @PatchMapping("/{sizeId}/availability")
    public ResponseEntity<ProductSizeResponse> updateAvailability(
            @PathVariable UUID productId,
            @PathVariable UUID sizeId,
            @RequestParam boolean available
    ) {
        return ResponseEntity.ok(
                productSizeService.updateAvailability(
                        productId, sizeId, available
                )
        );
    }
}