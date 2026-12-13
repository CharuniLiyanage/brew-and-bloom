package com.brewandbloom.backend.dto.response;

import java.util.List;
import java.util.UUID;

public record PublicReviewResponse(

        List<ReviewItem> reviews,

        int page,

        int size,

        long totalElements,

        int totalPages,

        boolean hasNext

) {

    public record ReviewItem(

            UUID id,

            String name,

            Integer foodRating,

            Integer serviceRating,

            double overallRating,

            String comment,

            boolean verifiedVisit

    ) {
    }
}