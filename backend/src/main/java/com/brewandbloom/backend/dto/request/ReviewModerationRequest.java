package com.brewandbloom.backend.dto.request;

import com.brewandbloom.backend.enums.ReviewPublicationStatus;

import jakarta.validation.constraints.NotNull;

public record ReviewModerationRequest(

        @NotNull
        ReviewPublicationStatus publicationStatus

) {
}