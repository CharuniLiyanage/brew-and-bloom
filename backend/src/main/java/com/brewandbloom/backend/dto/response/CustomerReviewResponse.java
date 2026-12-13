package com.brewandbloom.backend.dto.response;

import java.time.Instant;
import java.util.UUID;

public record CustomerReviewResponse(

        UUID id,

        UUID billId,

        String billNumber,

        UUID tableSessionId,

        String tableNumber,

        Integer foodRating,

        Integer serviceRating,

        String comment,

        Instant createdAt

) {
}