package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.StartTableSessionRequest;
import com.brewandbloom.backend.dto.response.TableSessionResponse;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.TableSessionService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk/sessions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskTableSessionController {

    private final TableSessionService sessionService;

    @PostMapping("/start")
    public ResponseEntity<TableSessionResponse> startSession(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @Valid
            @RequestBody
            StartTableSessionRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        sessionService.startSession(
                                principal,
                                request
                        )
                );
    }

    @GetMapping("/current")
    public ResponseEntity<TableSessionResponse>
    getCurrentSession(

            @AuthenticationPrincipal
            DevicePrincipal principal
    ) {

        return sessionService.getCurrentSession(principal)
                .map(session ->
                        ResponseEntity.ok()
                                .cacheControl(
                                        CacheControl.noStore()
                                )
                                .body(session)
                )
                .orElseGet(() ->
                        ResponseEntity.noContent()
                                .cacheControl(
                                        CacheControl.noStore()
                                )
                                .build()
                );
    }

    @PostMapping("/{sessionId}/cancel")
    public ResponseEntity<TableSessionResponse>
    cancelSession(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @PathVariable UUID sessionId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        sessionService.cancelSession(
                                principal,
                                sessionId
                        )
                );
    }
}