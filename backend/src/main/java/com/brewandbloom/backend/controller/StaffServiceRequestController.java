package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.ServiceRequestResponse;
import com.brewandbloom.backend.service.ServiceRequestService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/staff/service-requests")
@RequiredArgsConstructor
@PreAuthorize(
        "hasAnyRole('ADMIN','CASHIER','BARISTA','WAITER')"
)
public class StaffServiceRequestController {

    private final ServiceRequestService service;

    // GET ACTIVE REQUESTS

    @GetMapping
    public ResponseEntity<List<ServiceRequestResponse>>
    getActiveRequests() {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(service.getActiveRequests());
    }

    // ACCEPT REQUEST

    @PatchMapping("/{requestId}/accept")
    public ResponseEntity<ServiceRequestResponse>
    acceptRequest(
            @PathVariable UUID requestId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(service.acceptRequest(requestId));
    }

    // COMPLETE REQUEST

    @PatchMapping("/{requestId}/complete")
    public ResponseEntity<ServiceRequestResponse>
    completeRequest(
            @PathVariable UUID requestId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(service.completeRequest(requestId));
    }
}