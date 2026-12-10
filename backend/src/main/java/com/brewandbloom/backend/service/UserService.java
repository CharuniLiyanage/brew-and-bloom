
package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.RegisterRequest;
import com.brewandbloom.backend.dto.response.UserResponse;

import java.util.UUID;

public interface UserService {

    UserResponse registerCustomer(RegisterRequest request);

    UserResponse getUserById(UUID id);

    UserResponse getUserByEmail(String email);
}
