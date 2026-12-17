package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.ReservationStatus;

import java.time.Instant;
import java.util.UUID;

public record ReservationResponse(

        UUID id,

        String reservationReference,

        UUID customerId,

        String customerName,

        String customerEmail,

        String customerPhone,

        Integer guestCount,

        UUID tableId,

        String tableNumber,

        Integer tableCapacity,

        Instant startAt,

        Instant endAt,

        ReservationStatus status,

        String specialRequests,

        String staffNotes,

        Instant expiresAt,

        UUID confirmedById,

        String confirmedByName,

        Instant confirmedAt,

        UUID checkedInById,

        String checkedInByName,

        Instant checkedInAt,

        UUID tableSessionId,

        Instant completedAt,

        Instant cancelledAt,

        String cancellationReason,

        Instant createdAt,

        Instant updatedAt

) {
}