package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalTime;

public record CreateReservationRequest(

        @NotBlank(message = "Customer name is required")
        @Size(max = 150)
        String customerName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 255)
        String customerEmail,

        @NotBlank(message = "Phone number is required")
        @Size(min = 7, max = 20)
        @Pattern(
                regexp = "^[+]?[0-9 ()-]{7,20}$",
                message = "Enter a valid phone number"
        )
        String customerPhone,

        @NotNull(message = "Guest count is required")
        @Min(1)
        @Max(20)
        Integer guestCount,

        @NotNull(message = "Reservation date is required")
        LocalDate reservationDate,

        @NotNull(message = "Reservation time is required")
        LocalTime startTime,

        @Size(max = 1000)
        String specialRequests

) {
}