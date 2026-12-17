package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.UUID;

public record ReassignReservationRequest(

        @NotNull(message = "Table ID is required")
        UUID tableId,

        @Size(max = 1000)
        String staffNotes

) {
}