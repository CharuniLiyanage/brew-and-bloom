package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CustomizationGroupRequest;
import com.brewandbloom.backend.dto.response.CustomizationGroupResponse;
import com.brewandbloom.backend.service.CustomizationGroupService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/customization-groups")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class CustomizationGroupController {

    private final CustomizationGroupService customizationGroupService;

    @PostMapping
    public ResponseEntity<CustomizationGroupResponse> createGroup(
            @Valid @RequestBody CustomizationGroupRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customizationGroupService.createGroup(request));
    }

    @PutMapping("/{groupId}")
    public ResponseEntity<CustomizationGroupResponse> updateGroup(
            @PathVariable UUID groupId,
            @Valid @RequestBody CustomizationGroupRequest request
    ) {
        return ResponseEntity.ok(
                customizationGroupService.updateGroup(
                        groupId, request
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<CustomizationGroupResponse>> getAllGroups() {
        return ResponseEntity.ok(
                customizationGroupService.getAllGroups()
        );
    }

    @GetMapping("/active")
    public ResponseEntity<List<CustomizationGroupResponse>> getActiveGroups() {
        return ResponseEntity.ok(
                customizationGroupService.getActiveGroups()
        );
    }

    @GetMapping("/inactive")
    public ResponseEntity<List<CustomizationGroupResponse>> getInactiveGroups() {
        return ResponseEntity.ok(
                customizationGroupService.getInactiveGroups()
        );
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<CustomizationGroupResponse> getGroupById(
            @PathVariable UUID groupId
    ) {
        return ResponseEntity.ok(
                customizationGroupService.getGroupById(groupId)
        );
    }

    @PatchMapping("/{groupId}/activate")
    public ResponseEntity<CustomizationGroupResponse> activateGroup(
            @PathVariable UUID groupId
    ) {
        return ResponseEntity.ok(
                customizationGroupService.activateGroup(groupId)
        );
    }

    @PatchMapping("/{groupId}/deactivate")
    public ResponseEntity<CustomizationGroupResponse> deactivateGroup(
            @PathVariable UUID groupId
    ) {
        return ResponseEntity.ok(
                customizationGroupService.deactivateGroup(groupId)
        );
    }
}