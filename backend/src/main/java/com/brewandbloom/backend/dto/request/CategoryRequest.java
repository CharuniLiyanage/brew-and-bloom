package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 100)
    private String name;

    @Size(max = 2000)
    private String description;

    @Size(max = 2048)
    private String imageUrl;

    @NotNull
    @Min(value = 0)
    private Integer displayOrder = 0;

    @NotNull
    private Boolean active = true;
}