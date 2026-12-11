
package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.RegisterRequest;
import com.brewandbloom.backend.dto.request.UpdateProfileRequest;
import com.brewandbloom.backend.dto.response.UserResponse;
import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.DuplicateEmailException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.UserRepository;
import com.brewandbloom.backend.service.UserService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /* ========================================
       REGISTER CUSTOMER
    ======================================== */

    @Override
    @Transactional
    public UserResponse registerCustomer(RegisterRequest request) {

        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateEmailException(
                    "An account with this email already exists"
            );
        }

        if (request.getPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new IllegalArgumentException(
                    "Password must not exceed 72 UTF-8 bytes"
            );
        }

        User user = new User();

        user.setFirstName(request.getFirstName().trim());
        user.setLastName(request.getLastName().trim());
        user.setEmail(email);

        user.setPasswordHash(
                passwordEncoder.encode(request.getPassword())
        );

        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(Role.CUSTOMER);
        user.setActive(true);
        user.setEmailVerified(false);

        User savedUser = userRepository.save(user);

        return mapToResponse(savedUser);
    }

    /* ========================================
       GET USER BY ID
    ======================================== */

    @Override
    public UserResponse getUserById(UUID id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return mapToResponse(user);
    }

    /* ========================================
       GET USER BY EMAIL
    ======================================== */

    @Override
    public UserResponse getUserByEmail(String email) {

        User user = userRepository
                .findByEmailIgnoreCase(normalizeEmail(email))
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        return mapToResponse(user);
    }

    /* ========================================
       UPDATE CUSTOMER PROFILE
    ======================================== */

    @Override
    @Transactional
    public UserResponse updateProfile(
            String email,
            UpdateProfileRequest request
    ) {

        User user = userRepository
                .findByEmailIgnoreCase(normalizeEmail(email))
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found"
                        )
                );

        // Only active customers can update their profiles

        if (!user.isActive()) {
            throw new AccessDeniedException(
                    "This account is inactive"
            );
        }

        if (user.getRole() != Role.CUSTOMER) {
            throw new AccessDeniedException(
                    "Only customers can update their profile"
            );
        }

        // Update permitted personal information

        user.setFirstName(
                request.getFirstName().trim()
        );

        user.setLastName(
                request.getLastName().trim()
        );

        user.setPhoneNumber(
                normalizePhoneNumber(request.getPhoneNumber())
        );

        // Save changes to the database

        User updatedUser = userRepository.saveAndFlush(user);

        return mapToResponse(updatedUser);
    }

    /* ========================================
       NORMALIZE EMAIL
    ======================================== */

    private String normalizeEmail(String email) {

        return email.trim().toLowerCase(Locale.ROOT);
    }

    /* ========================================
       NORMALIZE PHONE NUMBER
    ======================================== */

    private String normalizePhoneNumber(String phoneNumber) {

        if (phoneNumber == null || phoneNumber.isBlank()) {
            return null;
        }

        return phoneNumber.trim();
    }

    /* ========================================
       MAP USER ENTITY TO RESPONSE DTO
    ======================================== */

    private UserResponse mapToResponse(User user) {

        return UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .profileImageUrl(user.getProfileImageUrl())
                .role(user.getRole())
                .active(user.isActive())
                .emailVerified(user.isEmailVerified())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
