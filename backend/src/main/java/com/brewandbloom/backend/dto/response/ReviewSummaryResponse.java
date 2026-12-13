package com.brewandbloom.backend.dto.response;

public record ReviewSummaryResponse(

        long totalReviews,

        double averageFoodRating,

        double averageServiceRating,

        double overallRating

) {
}