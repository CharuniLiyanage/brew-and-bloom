package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.ReservationAvailabilityResponse;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.ReservationSettings;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public interface ReservationAvailabilityService {

    ReservationAvailabilityResponse getAvailability(
            LocalDate reservationDate,
            Integer guestCount
    );

    void validateBooking(
            LocalDate reservationDate,
            LocalTime startTime,
            Integer guestCount,
            ReservationSettings settings
    );

    CafeTable allocateTable(
            Integer guestCount,
            Instant startAt,
            Instant endAt
    );

    CafeTable validateAssignedTable(
            UUID tableId,
            Integer guestCount,
            Instant startAt,
            Instant endAt,
            UUID excludedReservationId
    );
}