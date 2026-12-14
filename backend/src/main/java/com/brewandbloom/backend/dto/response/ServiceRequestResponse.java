package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.ServiceRequestStatus;
import com.brewandbloom.backend.enums.ServiceRequestType;

import java.time.Instant;
import java.util.UUID;

public record ServiceRequestResponse(

        UUID id,

        UUID tableSessionId,

        String tableNumber,

        ServiceRequestType requestType,

        ServiceRequestStatus status,

        String acceptedBy,

        Instant createdAt,

        Instant acceptedAt,

        Instant completedAt

) {
}