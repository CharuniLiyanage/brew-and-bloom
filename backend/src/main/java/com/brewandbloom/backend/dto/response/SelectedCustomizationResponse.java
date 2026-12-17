package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Builder
public class SelectedCustomizationResponse {

    private UUID groupId;

    private String groupName;

    private UUID optionId;

    private String optionName;

    private String imageUrl;

    private BigDecimal additionalPrice;
}