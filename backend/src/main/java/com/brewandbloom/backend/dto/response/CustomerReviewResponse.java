package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.ReviewPublicationStatus;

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

        Instant createdAt,

        boolean publicationConsent,

        ReviewPublicationStatus publicationStatus

) {
}