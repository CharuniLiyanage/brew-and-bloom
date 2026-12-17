package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.SubmitReviewRequest;
import com.brewandbloom.backend.dto.response.CustomerReviewResponse;
import com.brewandbloom.backend.dto.response.SessionCompletionResponse;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.CustomerReviewService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk/sessions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskCompletionController {

    private final CustomerReviewService reviewService;

    @GetMapping("/{sessionId}/completion")
    public ResponseEntity<SessionCompletionResponse>
    getCompletion(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @PathVariable UUID sessionId

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        reviewService.getCompletion(
                                principal,
                                sessionId
                        )
                );
    }

    @PostMapping("/{sessionId}/reviews")
    public ResponseEntity<CustomerReviewResponse>
    submitReview(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @PathVariable UUID sessionId,

            @Valid @RequestBody
            SubmitReviewRequest request

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        reviewService.submitReview(
                                principal,
                                sessionId,
                                request
                        )
                );
    }
}