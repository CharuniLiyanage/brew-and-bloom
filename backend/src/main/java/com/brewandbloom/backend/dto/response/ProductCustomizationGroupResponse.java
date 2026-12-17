package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ProductCustomizationGroupResponse {

    private UUID id;

    private UUID productId;

    private UUID customizationGroupId;

    private Integer displayOrder;

    private boolean active;

    private CustomizationGroupResponse customizationGroup;
}