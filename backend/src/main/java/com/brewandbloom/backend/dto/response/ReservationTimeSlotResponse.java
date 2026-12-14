package com.brewandbloom.backend.dto.response;

import java.time.LocalTime;

public record ReservationTimeSlotResponse(

        LocalTime startTime,

        LocalTime endTime,

        boolean available

) {
}