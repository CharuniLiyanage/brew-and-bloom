package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.ProductCustomizationGroupRequest;
import com.brewandbloom.backend.dto.response.ProductCustomizationGroupResponse;
import com.brewandbloom.backend.service.ProductCustomizationService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/products/{productId}/customization-groups")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ProductCustomizationController {

    private final ProductCustomizationService productCustomizationService;

    @PostMapping
    public ResponseEntity<ProductCustomizationGroupResponse> assignGroup(
            @PathVariable UUID productId,
            @Valid @RequestBody ProductCustomizationGroupRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productCustomizationService.assignGroup(
                        productId, request
                ));
    }

    @PutMapping("/{assignmentId}")
    public ResponseEntity<ProductCustomizationGroupResponse> updateAssignment(
            @PathVariable UUID productId,
            @PathVariable UUID assignmentId,
            @Valid @RequestBody ProductCustomizationGroupRequest request
    ) {
        return ResponseEntity.ok(
                productCustomizationService.updateAssignment(
                        productId, assignmentId, request
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<ProductCustomizationGroupResponse>> getAllAssignments(
            @PathVariable UUID productId
    ) {
        return ResponseEntity.ok(
                productCustomizationService.getAllAssignments(
                        productId
                )
        );
    }

    @GetMapping("/{assignmentId}")
    public ResponseEntity<ProductCustomizationGroupResponse> getAssignmentById(
            @PathVariable UUID productId,
            @PathVariable UUID assignmentId
    ) {
        return ResponseEntity.ok(
                productCustomizationService.getAssignmentById(
                        productId, assignmentId
                )
        );
    }

    @PatchMapping("/{assignmentId}/activate")
    public ResponseEntity<ProductCustomizationGroupResponse> activateAssignment(
            @PathVariable UUID productId,
            @PathVariable UUID assignmentId
    ) {
        return ResponseEntity.ok(
                productCustomizationService.activateAssignment(
                        productId, assignmentId
                )
        );
    }

    @PatchMapping("/{assignmentId}/deactivate")
    public ResponseEntity<ProductCustomizationGroupResponse> deactivateAssignment(
            @PathVariable UUID productId,
            @PathVariable UUID assignmentId
    ) {
        return ResponseEntity.ok(
                productCustomizationService.deactivateAssignment(
                        productId, assignmentId
                )
        );
    }
}