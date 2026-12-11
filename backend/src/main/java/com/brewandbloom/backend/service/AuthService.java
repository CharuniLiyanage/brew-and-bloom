
package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.GoogleLoginRequest;
import com.brewandbloom.backend.dto.request.LoginRequest;
import com.brewandbloom.backend.dto.request.RegisterRequest;
import com.brewandbloom.backend.dto.response.AuthResponse;
import com.brewandbloom.backend.dto.response.UserResponse;

public interface AuthService {

    UserResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse googleLogin(GoogleLoginRequest request);

    UserResponse getCurrentUser(String email);
}
