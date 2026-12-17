package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;

import java.time.LocalTime;

public record ReservationSettingsRequest(

        @NotNull
        Boolean reservationEnabled,

        @NotNull
        LocalTime openingTime,

        @NotNull
        LocalTime closingTime,

        @NotNull
        @Min(15)
        @Max(480)
        Integer reservationDurationMinutes,

        @NotNull
        @Min(5)
        @Max(120)
        Integer slotIntervalMinutes,

        @NotNull
        @Min(1)
        @Max(365)
        Integer advanceBookingDays,

        @NotNull
        @Min(0)
        @Max(1440)
        Integer minimumAdvanceMinutes,

        @NotNull
        @Min(0)
        @Max(60)
        Integer lateArrivalMinutes,

        @NotNull
        @Min(5)
        @Max(1440)
        Integer pendingExpiryMinutes,

        @NotNull
        @Min(1)
        @Max(20)
        Integer maximumGuests,

        @NotNull
        Boolean autoConfirm

) {
}