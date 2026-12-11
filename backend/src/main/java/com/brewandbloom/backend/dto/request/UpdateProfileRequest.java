package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProfileRequest {

    @NotBlank(message = "First name is required")
    @Size(
            max = 100,
            message = "First name must not exceed 100 characters"
    )
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(
            max = 100,
            message = "Last name must not exceed 100 characters"
    )
    private String lastName;

    @Size(
            max = 20,
            message = "Phone number must not exceed 20 characters"
    )
    @Pattern(
            regexp = "^(\\+?[0-9]{7,15})?$",
            message = "Please enter a valid phone number"
    )
    private String phoneNumber;
}