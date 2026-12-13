package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SubmitReviewRequest(

        @NotNull
        @Min(1)
        @Max(5)
        Integer foodRating,

        @NotNull
        @Min(1)
        @Max(5)
        Integer serviceRating,

        @Size(max = 500)
        String comment,

        boolean publicationConsent

) {
}