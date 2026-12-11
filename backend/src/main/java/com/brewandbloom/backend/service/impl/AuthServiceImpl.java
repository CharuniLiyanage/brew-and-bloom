
package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.GoogleLoginRequest;
import com.brewandbloom.backend.dto.request.LoginRequest;
import com.brewandbloom.backend.dto.request.RegisterRequest;
import com.brewandbloom.backend.dto.response.AuthResponse;
import com.brewandbloom.backend.dto.response.UserResponse;
import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.AuthProvider;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.DuplicateEmailException;
import com.brewandbloom.backend.repository.UserRepository;
import com.brewandbloom.backend.security.GoogleTokenService;
import com.brewandbloom.backend.security.JwtService;
import com.brewandbloom.backend.service.AuthService;
import com.brewandbloom.backend.service.UserService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserService userService;
    private final UserRepository userRepository;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final GoogleTokenService googleTokenService;
    private final PasswordEncoder passwordEncoder;

    // Email and password registration

    @Override
    public UserResponse register(RegisterRequest request) {

        return userService.registerCustomer(request);
    }

    // Email and password login

    @Override
    public AuthResponse login(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (request.getPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new BadCredentialsException(
                    "Invalid email or password"
            );
        }

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                email,
                                request.getPassword()
                        )
                );

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Invalid email or password"
                        )
                );

        if (user.getAuthProvider() != AuthProvider.LOCAL) {

            throw new BadCredentialsException(
                    "Invalid email or password"
            );
        }

        return buildAuthResponse(
                userDetails,
                "Login successful"
        );
    }

    // Google authentication

    @Override
    @Transactional
    public AuthResponse googleLogin(GoogleLoginRequest request) {

        GoogleTokenService.GoogleUserInfo googleUser =
                googleTokenService.verifyToken(
                        request.getIdToken()
                );

        String email = googleUser.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (email.length() > 255
                || googleUser.googleSub().length() > 255) {

            throw new BadCredentialsException(
                    "Invalid Google account information"
            );
        }

        User user = userRepository
                .findByGoogleSub(googleUser.googleSub())
                .orElse(null);

        // Existing Google user

        if (user != null) {

            if (!user.isActive()
                    || user.getAuthProvider() != AuthProvider.GOOGLE
                    || user.getRole() != Role.CUSTOMER) {

                throw new BadCredentialsException(
                        "Google authentication is unavailable for this account"
                );
            }

            if (!user.getEmail().equalsIgnoreCase(email)) {

                throw new BadCredentialsException(
                        "Google account email has changed"
                );
            }

        } else {

            // Prevent automatic account linking

            if (userRepository.existsByEmailIgnoreCase(email)) {

                throw new DuplicateEmailException(
                        "An account already exists with this email. "
                                + "Please use your original sign-in method."
                );
            }

            // Create new Google customer

            user = new User();

            user.setFirstName(
                    normalizeName(
                            googleUser.firstName(),
                            "Google"
                    )
            );

            user.setLastName(
                    normalizeName(
                            googleUser.lastName(),
                            "User"
                    )
            );

            user.setEmail(email);

            // Random password hash.
            // Google users cannot use password login.

            user.setPasswordHash(
                    passwordEncoder.encode(
                            UUID.randomUUID().toString()
                    )
            );

            user.setAuthProvider(AuthProvider.GOOGLE);

            user.setGoogleSub(googleUser.googleSub());

            user.setRole(Role.CUSTOMER);

            user.setActive(true);

            user.setEmailVerified(true);

            user.setProfileImageUrl(
                    googleUser.profileImageUrl()
            );

            user = userRepository.saveAndFlush(user);
        }

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(
                        user.getEmail()
                );

        return buildAuthResponse(
                userDetails,
                "Google login successful"
        );
    }

    // Current authenticated user

    @Override
    public UserResponse getCurrentUser(String email) {

        return userService.getUserByEmail(email);
    }

    // Generate authentication response

    private AuthResponse buildAuthResponse(
            UserDetails userDetails,
            String message
    ) {

        String accessToken =
                jwtService.generateToken(userDetails);

        UserResponse userResponse =
                userService.getUserByEmail(
                        userDetails.getUsername()
                );

        return AuthResponse.builder()
                .message(message)
                .accessToken(accessToken)
                .tokenType("Bearer")
                .expiresIn(
                        jwtService.getExpiration() / 1000
                )
                .user(userResponse)
                .build();
    }

    // Handle missing or long Google names

    private String normalizeName(
            String name,
            String fallback
    ) {

        if (name == null || name.isBlank()) {

            return fallback;
        }

        String normalized = name.trim();

        return normalized.length() > 100
                ? normalized.substring(0, 100)
                : normalized;
    }
}
