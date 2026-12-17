
package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.UpdateProfileRequest;
import com.brewandbloom.backend.dto.response.UserResponse;
import com.brewandbloom.backend.service.UserService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /* ========================================
       UPDATE CUSTOMER PROFILE
    ======================================== */

    @PutMapping("/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<UserResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request
    ) {

        UserResponse updatedUser = userService.updateProfile(
                authentication.getName(),
                request
        );

        return ResponseEntity.ok(updatedUser);
    }
}