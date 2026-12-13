package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.TableSessionStatus;

import java.time.Instant;
import java.util.UUID;

public record TableSessionResponse(
        UUID id,
        String sessionNumber,
        UUID tableId,
        String tableNumber,
        String tableName,
        UUID deviceId,
        String deviceName,
        Integer seatingCapacity,
        Integer guestCount,
        TableSessionStatus status,
        boolean open,
        Instant startedAt,
        Instant endedAt,
        Instant updatedAt
) {}