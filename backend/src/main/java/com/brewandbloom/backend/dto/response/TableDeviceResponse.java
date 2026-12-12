package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.UUID;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record TableDeviceResponse(
        UUID id,
        UUID tableId,
        String tableNumber,
        String tableName,
        Integer seatingCapacity,
        String deviceName,
        TableDeviceStatus status,
        boolean online,
        boolean tableActive,
        TableOperationalStatus operationalStatus,
        Instant registeredAt,
        Instant lastSeenAt,
        Instant revokedAt,
        String deviceCredential
) {}