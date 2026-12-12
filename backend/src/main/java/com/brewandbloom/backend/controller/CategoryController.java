package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CategoryRequest;
import com.brewandbloom.backend.dto.response.CategoryResponse;
import com.brewandbloom.backend.service.CategoryService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/categories")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoryService.createCategory(request));
    }

    @PutMapping("/{categoryId}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable UUID categoryId,
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(
                categoryService.updateCategory(categoryId, request)
        );
    }

    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        return ResponseEntity.ok(
                categoryService.getAllCategories()
        );
    }

    @GetMapping("/active")
    public ResponseEntity<List<CategoryResponse>> getActiveCategories() {
        return ResponseEntity.ok(
                categoryService.getActiveCategories()
        );
    }

    @GetMapping("/inactive")
    public ResponseEntity<List<CategoryResponse>> getInactiveCategories() {
        return ResponseEntity.ok(
                categoryService.getInactiveCategories()
        );
    }

    @GetMapping("/{categoryId}")
    public ResponseEntity<CategoryResponse> getCategoryById(
            @PathVariable UUID categoryId
    ) {
        return ResponseEntity.ok(
                categoryService.getCategoryById(categoryId)
        );
    }

    @PatchMapping("/{categoryId}/activate")
    public ResponseEntity<CategoryResponse> activateCategory(
            @PathVariable UUID categoryId
    ) {
        return ResponseEntity.ok(
                categoryService.activateCategory(categoryId)
        );
    }

    @PatchMapping("/{categoryId}/deactivate")
    public ResponseEntity<CategoryResponse> deactivateCategory(
            @PathVariable UUID categoryId
    ) {
        return ResponseEntity.ok(
                categoryService.deactivateCategory(categoryId)
        );
    }
}