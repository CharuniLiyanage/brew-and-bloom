package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.DevicePairingRequest;
import com.brewandbloom.backend.dto.response.DevicePairingCodeResponse;
import com.brewandbloom.backend.dto.response.TableDeviceResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TableDeviceService {

    DevicePairingCodeResponse generatePairingCode(
            UUID tableId,
            String adminEmail
    );

    TableDeviceResponse pairDevice(
            DevicePairingRequest request
    );

    List<TableDeviceResponse> getTableDevices(
            UUID tableId
    );

    TableDeviceResponse revokeDevice(
            UUID deviceId
    );

    Optional<DevicePrincipal> authenticateDevice(
            String credential
    );

    TableDeviceResponse getCurrentDevice(
            DevicePrincipal principal
    );

    TableDeviceResponse heartbeat(
            DevicePrincipal principal
    );
}