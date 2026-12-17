package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.ReservationStatus;

import java.time.Instant;
import java.util.UUID;

public record CustomerReservationResponse(

        UUID id,

        String reservationReference,

        String customerName,

        String customerEmail,

        String customerPhone,

        Integer guestCount,

        String tableNumber,

        Instant startAt,

        Instant endAt,

        ReservationStatus status,

        String specialRequests,

        Instant expiresAt,

        Instant confirmedAt,

        Instant checkedInAt,

        Instant completedAt,

        Instant cancelledAt,

        Instant createdAt,

        boolean cancellable

) {
}