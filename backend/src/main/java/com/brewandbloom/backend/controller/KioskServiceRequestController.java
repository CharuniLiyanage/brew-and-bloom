package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CreateServiceRequest;
import com.brewandbloom.backend.dto.response.ServiceRequestResponse;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.ServiceRequestService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk/service-requests")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskServiceRequestController {

    private final ServiceRequestService service;

    // CREATE REQUEST

    @PostMapping
    public ResponseEntity<ServiceRequestResponse>
    createRequest(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @RequestParam
            UUID sessionId,

            @Valid @RequestBody
            CreateServiceRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        service.createRequest(
                                principal,
                                sessionId,
                                request
                        )
                );
    }

    // GET CURRENT REQUEST

    @GetMapping("/current")
    public ResponseEntity<ServiceRequestResponse>
    getCurrentRequest(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @RequestParam
            UUID sessionId
    ) {

        return service
                .getCurrentRequest(principal, sessionId)
                .map(request ->
                        ResponseEntity.ok()
                                .cacheControl(
                                        CacheControl.noStore()
                                )
                                .body(request)
                )
                .orElseGet(() ->
                        ResponseEntity.noContent()
                                .cacheControl(
                                        CacheControl.noStore()
                                )
                                .build()
                );
    }

    // CANCEL REQUEST

    @PatchMapping("/{requestId}/cancel")
    public ResponseEntity<ServiceRequestResponse>
    cancelRequest(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @RequestParam
            UUID sessionId,

            @PathVariable
            UUID requestId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        service.cancelRequest(
                                principal,
                                sessionId,
                                requestId
                        )
                );
    }
}