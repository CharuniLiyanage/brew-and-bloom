package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.Size;

public record CustomerReservationCancelRequest(

        @Size(
                max = 500,
                message = "Cancellation reason cannot exceed 500 characters"
        )
        String reason

) {
}