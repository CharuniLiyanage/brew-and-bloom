package com.brewandbloom.backend.dto.response;

import java.time.LocalDate;
import java.util.List;

public record ReservationAvailabilityResponse(

        LocalDate reservationDate,

        Integer guestCount,

        boolean reservationEnabled,

        Integer reservationDurationMinutes,

        String timeZone,

        List<ReservationTimeSlotResponse> slots,

        String message

) {
}