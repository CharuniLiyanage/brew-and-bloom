package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.DevicePairingCodeResponse;
import com.brewandbloom.backend.dto.response.TableDeviceResponse;
import com.brewandbloom.backend.service.TableDeviceService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminTableDeviceController {

    private final TableDeviceService deviceService;

    @PostMapping("/tables/{tableId}/pairing-code")
    public ResponseEntity<DevicePairingCodeResponse>
    generatePairingCode(
            @PathVariable UUID tableId,
            Principal principal
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(
                        deviceService.generatePairingCode(
                                tableId,
                                principal.getName()
                        )
                );
    }

    @GetMapping("/tables/{tableId}/devices")
    public ResponseEntity<List<TableDeviceResponse>>
    getTableDevices(
            @PathVariable UUID tableId
    ) {

        return ResponseEntity.ok(
                deviceService.getTableDevices(tableId)
        );
    }

    @PatchMapping("/devices/{deviceId}/revoke")
    public ResponseEntity<TableDeviceResponse> revokeDevice(
            @PathVariable UUID deviceId
    ) {

        return ResponseEntity.ok(
                deviceService.revokeDevice(deviceId)
        );
    }
}