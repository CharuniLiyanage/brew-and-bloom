package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class CategoryResponse {

    private UUID id;

    private String name;

    private String slug;

    private String description;

    private String imageUrl;

    private Integer displayOrder;

    private boolean active;

    private Instant createdAt;

    private Instant updatedAt;
}