package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class CustomizationOptionResponse {

    private UUID id;

    private UUID customizationGroupId;

    private String name;

    private String description;

    private BigDecimal additionalPrice;

    private String imageUrl;

    private boolean defaultOption;

    private boolean available;

    private boolean active;

    private Integer displayOrder;

    private Instant createdAt;

    private Instant updatedAt;
}