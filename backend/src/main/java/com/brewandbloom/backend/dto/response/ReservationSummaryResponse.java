package com.brewandbloom.backend.dto.response;

import java.time.LocalDate;

public record ReservationSummaryResponse(

        LocalDate date,

        long totalReservations,

        long pendingReservations,

        long confirmedReservations,

        long checkedInReservations,

        long completedReservations,

        long cancelledReservations,

        long rejectedReservations,

        long noShowReservations,

        long expiredReservations,

        long totalExpectedGuests

) {
}