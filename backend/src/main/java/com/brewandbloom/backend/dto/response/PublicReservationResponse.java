package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.ReservationStatus;

import java.time.Instant;

public record PublicReservationResponse(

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

        Instant cancelledAt,

        String cancellationReason,

        Instant createdAt,

        boolean cancellable

) {
}