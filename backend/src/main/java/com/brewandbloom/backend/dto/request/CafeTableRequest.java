package com.brewandbloom.backend.dto.request;

import com.brewandbloom.backend.enums.TableLocation;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CafeTableRequest {

    @NotBlank(message = "Table number is required")
    @Size(
            max = 20,
            message = "Table number cannot exceed 20 characters"
    )
    @Pattern(
            regexp = "^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$",
            message = "Table number must contain letters, numbers or hyphens"
    )
    private String tableNumber;

    @NotBlank(message = "Table name is required")
    @Size(
            max = 100,
            message = "Table name cannot exceed 100 characters"
    )
    private String name;

    @NotNull(message = "Seating capacity is required")
    @Min(value = 1, message = "Minimum seating capacity is 1")
    @Max(value = 20, message = "Maximum seating capacity is 20")
    private Integer seatingCapacity;

    @NotNull(message = "Table location is required")
    private TableLocation location;

}