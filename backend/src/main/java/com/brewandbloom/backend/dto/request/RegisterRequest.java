
package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Size(max = 255)
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 64,
            message = "Password must contain 8 to 64 characters")
    private String password;

    @Size(max = 20)
    @Pattern(
            regexp = "^\\+?[0-9]{7,15}$",
            message = "Invalid phone number"
    )
    private String phoneNumber;
}
