package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.SubmitReviewRequest;
import com.brewandbloom.backend.dto.response.CustomerReviewResponse;
import com.brewandbloom.backend.dto.response.ReviewSummaryResponse;
import com.brewandbloom.backend.dto.response.SessionCompletionResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.List;
import java.util.UUID;

public interface CustomerReviewService {

    SessionCompletionResponse getCompletion(
            DevicePrincipal principal,
            UUID sessionId
    );

    CustomerReviewResponse submitReview(
            DevicePrincipal principal,
            UUID sessionId,
            SubmitReviewRequest request
    );

    List<CustomerReviewResponse> getReviews();

    ReviewSummaryResponse getSummary();
}