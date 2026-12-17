package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ProductCustomizationGroupRequest {

    @NotNull(message = "Customization group is required")
    private UUID customizationGroupId;

    @NotNull
    @Min(value = 0)
    private Integer displayOrder = 0;

    @NotNull
    private Boolean active = true;
}