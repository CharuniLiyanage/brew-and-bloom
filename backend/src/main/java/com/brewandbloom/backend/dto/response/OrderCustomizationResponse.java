package com.brewandbloom.backend.dto.response;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderCustomizationResponse(

        UUID id,
        UUID groupId,
        String groupName,
        UUID optionId,
        String optionName,
        String imageUrl,
        BigDecimal additionalPrice

) {
}