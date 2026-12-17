package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.Size;

public record ReservationDecisionRequest(

        @Size(max = 500)
        String reason,

        @Size(max = 1000)
        String staffNotes

) {
}