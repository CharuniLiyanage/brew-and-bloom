package com.brewandbloom.backend.dto.response;

public record ReservationCreationResponse(

        CustomerReservationResponse reservation,

        String message

) {
}