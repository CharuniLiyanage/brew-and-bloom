package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CustomizationGroupRequest {

    @NotBlank(message = "Group name is required")
    @Size(max = 100)
    private String name;

    @Size(max = 2000)
    private String description;

    @NotNull
    @Min(value = 0)
    private Integer minSelections = 0;

    @NotNull
    @Min(value = 1)
    private Integer maxSelections = 1;

    @NotNull
    @Min(value = 0)
    private Integer displayOrder = 0;

    @NotNull
    private Boolean active = true;

    @AssertTrue(
            message = "Maximum selections must be greater than or equal to minimum selections"
    )
    public boolean isSelectionRangeValid() {
        if (minSelections == null || maxSelections == null) {
            return true;
        }

        return maxSelections >= minSelections;
    }
}