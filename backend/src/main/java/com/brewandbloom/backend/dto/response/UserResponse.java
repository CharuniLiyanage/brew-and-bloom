
package com.brewandbloom.backend.dto.response;

import com.brewandbloom.backend.enums.Role;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class UserResponse {

    private UUID id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String profileImageUrl;
    private Role role;
    private boolean active;
    private boolean emailVerified;
    private Instant createdAt;
    private Instant updatedAt;
}
