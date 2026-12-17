package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelReservationRequest(

        @NotBlank
        @Size(max = 50)
        String reservationReference,

        @NotBlank
        @Size(min = 43, max = 43)
        String accessToken,

        @Size(max = 500)
        String reason

) {
}