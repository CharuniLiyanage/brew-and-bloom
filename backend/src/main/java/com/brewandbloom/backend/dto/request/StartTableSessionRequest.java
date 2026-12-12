package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record StartTableSessionRequest(

        @NotNull
        @Min(1)
        @Max(20)
        Integer guestCount

) {}