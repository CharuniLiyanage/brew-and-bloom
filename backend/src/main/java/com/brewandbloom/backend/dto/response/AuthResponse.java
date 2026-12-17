
package com.brewandbloom.backend.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponse {

    private String message;
    private String accessToken;
    private String tokenType;
    private long expiresIn;
    private UserResponse user;
}
