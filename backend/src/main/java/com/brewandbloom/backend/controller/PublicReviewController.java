package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.PublicReviewResponse;
import com.brewandbloom.backend.dto.response.ReviewSummaryResponse;

import com.brewandbloom.backend.service.PublicReviewService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/reviews")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
public class PublicReviewController {

    private final PublicReviewService publicReviewService;

    @GetMapping("/summary")
    public ResponseEntity<ReviewSummaryResponse> getSummary() {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(publicReviewService.getSummary());
    }

    @GetMapping
    public ResponseEntity<PublicReviewResponse> getReviews(

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "6")
            int size

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        publicReviewService
                                .getPublishedReviews(page, size)
                );
    }
}