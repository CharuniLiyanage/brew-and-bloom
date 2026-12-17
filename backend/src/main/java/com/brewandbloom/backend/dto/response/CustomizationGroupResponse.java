package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class CustomizationGroupResponse {

    private UUID id;

    private String name;

    private String slug;

    private String description;

    private Integer minSelections;

    private Integer maxSelections;

    private Integer displayOrder;

    private boolean active;

    @Builder.Default
    private List<CustomizationOptionResponse> options = List.of();

    private Instant createdAt;

    private Instant updatedAt;
}