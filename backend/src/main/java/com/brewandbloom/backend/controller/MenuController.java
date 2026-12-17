package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.CategoryResponse;
import com.brewandbloom.backend.dto.response.ProductResponse;
import com.brewandbloom.backend.dto.response.ProductDetailResponse;
import com.brewandbloom.backend.service.MenuService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
@RequiredArgsConstructor
public class MenuController {

    private final MenuService menuService;

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryResponse>> getCategories() {
        return ResponseEntity.ok(
                menuService.getCategories()
        );
    }

    @GetMapping("/categories/{categorySlug}")
    public ResponseEntity<CategoryResponse> getCategoryBySlug(
            @PathVariable String categorySlug
    ) {
        return ResponseEntity.ok(
                menuService.getCategoryBySlug(categorySlug)
        );
    }

    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> getProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "false") Boolean availableOnly
    ) {
        return ResponseEntity.ok(
                menuService.getProducts(
                        category, keyword, availableOnly
                )
        );
    }

    @GetMapping("/products/featured")
    public ResponseEntity<List<ProductResponse>> getFeaturedProducts() {
        return ResponseEntity.ok(
                menuService.getFeaturedProducts()
        );
    }

    @GetMapping("/products/customizable")
    public ResponseEntity<List<ProductResponse>> getCustomizableProducts() {
        return ResponseEntity.ok(
                menuService.getCustomizableProducts()
        );
    }

    @GetMapping("/products/{productSlug}")
    public ResponseEntity<ProductDetailResponse> getProductDetails(
            @PathVariable String productSlug
    ) {
        return ResponseEntity.ok(
                menuService.getProductDetails(productSlug)
        );
    }
}