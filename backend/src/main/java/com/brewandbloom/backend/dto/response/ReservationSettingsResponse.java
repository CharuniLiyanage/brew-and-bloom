package com.brewandbloom.backend.dto.response;

import java.time.Instant;
import java.time.LocalTime;

public record ReservationSettingsResponse(

        boolean reservationEnabled,

        LocalTime openingTime,

        LocalTime closingTime,

        Integer reservationDurationMinutes,

        Integer slotIntervalMinutes,

        Integer advanceBookingDays,

        Integer minimumAdvanceMinutes,

        Integer lateArrivalMinutes,

        Integer pendingExpiryMinutes,

        Integer maximumGuests,

        boolean autoConfirm,

        String timeZone,

        Instant updatedAt

) {
}