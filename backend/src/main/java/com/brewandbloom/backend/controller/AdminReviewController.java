package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.CustomerReviewResponse;
import com.brewandbloom.backend.dto.response.ReviewSummaryResponse;

import com.brewandbloom.backend.service.CustomerReviewService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/reviews")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminReviewController {

    private final CustomerReviewService reviewService;

    @GetMapping
    public ResponseEntity<List<CustomerReviewResponse>>
    getReviews() {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(reviewService.getReviews());
    }

    @GetMapping("/summary")
    public ResponseEntity<ReviewSummaryResponse>
    getSummary() {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(reviewService.getSummary());
    }
}