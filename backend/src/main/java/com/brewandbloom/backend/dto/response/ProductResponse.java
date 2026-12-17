package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class ProductResponse {

    private UUID id;

    private UUID categoryId;

    private String categoryName;

    private String categorySlug;

    private String name;

    private String slug;

    private String description;

    private BigDecimal basePrice;

    private String imageUrl;

    private boolean available;

    private boolean featured;

    private boolean active;

    private boolean hasSizes;

    private boolean customizable;

    private Instant createdAt;

    private Instant updatedAt;
}