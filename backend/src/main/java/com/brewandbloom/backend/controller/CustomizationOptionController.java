package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CustomizationOptionRequest;
import com.brewandbloom.backend.dto.response.CustomizationOptionResponse;
import com.brewandbloom.backend.service.CustomizationOptionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/customization-groups/{groupId}/options")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class CustomizationOptionController {

    private final CustomizationOptionService customizationOptionService;

    @PostMapping
    public ResponseEntity<CustomizationOptionResponse> createOption(
            @PathVariable UUID groupId,
            @Valid @RequestBody CustomizationOptionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customizationOptionService.createOption(
                        groupId, request
                ));
    }

    @PutMapping("/{optionId}")
    public ResponseEntity<CustomizationOptionResponse> updateOption(
            @PathVariable UUID groupId,
            @PathVariable UUID optionId,
            @Valid @RequestBody CustomizationOptionRequest request
    ) {
        return ResponseEntity.ok(
                customizationOptionService.updateOption(
                        groupId, optionId, request
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<CustomizationOptionResponse>> getAllOptions(
            @PathVariable UUID groupId
    ) {
        return ResponseEntity.ok(
                customizationOptionService.getAllOptions(groupId)
        );
    }

    @GetMapping("/{optionId}")
    public ResponseEntity<CustomizationOptionResponse> getOptionById(
            @PathVariable UUID groupId,
            @PathVariable UUID optionId
    ) {
        return ResponseEntity.ok(
                customizationOptionService.getOptionById(
                        groupId, optionId
                )
        );
    }

    @PatchMapping("/{optionId}/activate")
    public ResponseEntity<CustomizationOptionResponse> activateOption(
            @PathVariable UUID groupId,
            @PathVariable UUID optionId
    ) {
        return ResponseEntity.ok(
                customizationOptionService.activateOption(
                        groupId, optionId
                )
        );
    }

    @PatchMapping("/{optionId}/deactivate")
    public ResponseEntity<CustomizationOptionResponse> deactivateOption(
            @PathVariable UUID groupId,
            @PathVariable UUID optionId
    ) {
        return ResponseEntity.ok(
                customizationOptionService.deactivateOption(
                        groupId, optionId
                )
        );
    }

    @PatchMapping("/{optionId}/availability")
    public ResponseEntity<CustomizationOptionResponse> updateAvailability(
            @PathVariable UUID groupId,
            @PathVariable UUID optionId,
            @RequestParam boolean available
    ) {
        return ResponseEntity.ok(
                customizationOptionService.updateAvailability(
                        groupId, optionId, available
                )
        );
    }

    @PatchMapping("/{optionId}/default")
    public ResponseEntity<CustomizationOptionResponse> updateDefaultStatus(
            @PathVariable UUID groupId,
            @PathVariable UUID optionId,
            @RequestParam boolean defaultOption
    ) {
        return ResponseEntity.ok(
                customizationOptionService.updateDefaultStatus(
                        groupId, optionId, defaultOption
                )
        );
    }
}