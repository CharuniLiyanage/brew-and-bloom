package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.DevicePairingRequest;
import com.brewandbloom.backend.dto.response.TableDeviceResponse;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.TableDeviceService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/kiosk")
@RequiredArgsConstructor
public class KioskDeviceController {

    private final TableDeviceService deviceService;

    @PostMapping("/devices/pair")
    public ResponseEntity<TableDeviceResponse> pairDevice(
            @Valid @RequestBody DevicePairingRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(deviceService.pairDevice(request));
    }

    @GetMapping("/device")
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public ResponseEntity<TableDeviceResponse> getDevice(
            @AuthenticationPrincipal DevicePrincipal principal
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        deviceService.getCurrentDevice(
                                principal
                        )
                );
    }

    @PostMapping("/device/heartbeat")
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public ResponseEntity<TableDeviceResponse> heartbeat(
            @AuthenticationPrincipal DevicePrincipal principal
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(deviceService.heartbeat(principal));
    }
}