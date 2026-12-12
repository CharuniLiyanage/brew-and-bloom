package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.ProductRequest;
import com.brewandbloom.backend.dto.response.ProductResponse;
import com.brewandbloom.backend.service.ProductService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/products")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ProductController {

    private final ProductService productService;

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @Valid @RequestBody ProductRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.createProduct(request));
    }

    @PutMapping("/{productId}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable UUID productId,
            @Valid @RequestBody ProductRequest request
    ) {
        return ResponseEntity.ok(
                productService.updateProduct(productId, request)
        );
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts(
            @RequestParam(required = false) UUID categoryId
    ) {
        if (categoryId != null) {
            return ResponseEntity.ok(
                    productService.getProductsByCategory(categoryId)
            );
        }

        return ResponseEntity.ok(
                productService.getAllProducts()
        );
    }

    @GetMapping("/{productId}")
    public ResponseEntity<ProductResponse> getProductById(
            @PathVariable UUID productId
    ) {
        return ResponseEntity.ok(
                productService.getProductById(productId)
        );
    }

    @PatchMapping("/{productId}/activate")
    public ResponseEntity<ProductResponse> activateProduct(
            @PathVariable UUID productId
    ) {
        return ResponseEntity.ok(
                productService.activateProduct(productId)
        );
    }

    @PatchMapping("/{productId}/deactivate")
    public ResponseEntity<ProductResponse> deactivateProduct(
            @PathVariable UUID productId
    ) {
        return ResponseEntity.ok(
                productService.deactivateProduct(productId)
        );
    }

    @PatchMapping("/{productId}/availability")
    public ResponseEntity<ProductResponse> updateAvailability(
            @PathVariable UUID productId,
            @RequestParam boolean available
    ) {
        return ResponseEntity.ok(
                productService.updateAvailability(
                        productId, available
                )
        );
    }

    @PatchMapping("/{productId}/featured")
    public ResponseEntity<ProductResponse> updateFeaturedStatus(
            @PathVariable UUID productId,
            @RequestParam boolean featured
    ) {
        return ResponseEntity.ok(
                productService.updateFeaturedStatus(
                        productId, featured
                )
        );
    }
}