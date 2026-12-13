package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.PublicReviewResponse;
import com.brewandbloom.backend.dto.response.ReviewSummaryResponse;

import com.brewandbloom.backend.entity.CustomerReview;
import com.brewandbloom.backend.enums.ReviewPublicationStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CustomerReviewRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PublicReviewService {

    private final CustomerReviewRepository reviewRepository;

    // ==========================================
    // PUBLIC: RATING SUMMARY
    // ==========================================

    @Transactional(readOnly = true)
    @PreAuthorize("permitAll()")
    public ReviewSummaryResponse getSummary() {

        long totalReviews = reviewRepository.count();

        Double foodAverage =
                reviewRepository.averageFoodRating();

        Double serviceAverage =
                reviewRepository.averageServiceRating();

        double food = foodAverage == null
                ? 0.0
                : foodAverage;

        double service = serviceAverage == null
                ? 0.0
                : serviceAverage;

        return new ReviewSummaryResponse(
                totalReviews,
                roundRating(food),
                roundRating(service),
                roundRating((food + service) / 2.0)
        );
    }

    // ==========================================
    // PUBLIC: PUBLISHED REVIEWS
    // ==========================================

    @Transactional(readOnly = true)
    @PreAuthorize("permitAll()")
    public PublicReviewResponse getPublishedReviews(
            int page,
            int size
    ) {

        if (page < 0 || size < 1 || size > 20
                || page > 10000) {

            throw new BusinessRuleException(
                    "Invalid review pagination"
            );
        }

        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("createdAt"),
                        Sort.Order.desc("id")
                )
        );

        Page<CustomerReview> result =
                reviewRepository
                        .findByPublicationConsentTrueAndPublicationStatusAndCommentIsNotNull(
                                ReviewPublicationStatus.PUBLISHED,
                                pageable
                        );

        List<PublicReviewResponse.ReviewItem> reviews =
                result.getContent()
                        .stream()
                        .map(this::mapPublicReview)
                        .toList();

        return new PublicReviewResponse(
                reviews,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.hasNext()
        );
    }

    // ==========================================
    // ADMIN: MODERATE REVIEW
    // ==========================================

    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public void moderateReview(
            UUID reviewId,
            ReviewPublicationStatus status
    ) {

        if (status == null) {
            throw new BusinessRuleException(
                    "Publication status is required"
            );
        }

        CustomerReview review = reviewRepository
                .findByIdForUpdate(reviewId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Review not found"
                        )
                );

        if (status != ReviewPublicationStatus.HIDDEN) {

            if (!review.isPublicationConsent()) {

                throw new BusinessRuleException(
                        "Customer has not consented to publication"
                );
            }

            if (review.getComment() == null
                    || review.getComment().isBlank()) {

                throw new BusinessRuleException(
                        "Review does not contain a comment"
                );
            }
        }

        review.setPublicationStatus(status);

        reviewRepository.saveAndFlush(review);
    }

    // ==========================================
    // PUBLIC RESPONSE MAPPING
    // ==========================================

    private PublicReviewResponse.ReviewItem mapPublicReview(
            CustomerReview review
    ) {

        double overallRating = roundRating(
                (review.getFoodRating()
                        + review.getServiceRating()) / 2.0
        );

        return new PublicReviewResponse.ReviewItem(

                review.getId(),

                "Anonymous Guest",

                review.getFoodRating(),

                review.getServiceRating(),

                overallRating,

                review.getComment(),

                true
        );
    }

    private double roundRating(double value) {

        return Math.round(value * 100.0) / 100.0;
    }
}