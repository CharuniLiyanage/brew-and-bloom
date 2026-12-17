
package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GoogleLoginRequest {

    @NotBlank(message = "Google ID token is required")
    @Size(max = 10000, message = "Google ID token is too long")
    private String idToken;
}
