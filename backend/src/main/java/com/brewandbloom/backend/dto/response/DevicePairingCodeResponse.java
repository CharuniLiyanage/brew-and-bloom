package com.brewandbloom.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

public record DevicePairingCodeResponse(
        UUID tableId,
        String tableNumber,
        String tableName,
        String pairingCode,
        Instant expiresAt
) {}