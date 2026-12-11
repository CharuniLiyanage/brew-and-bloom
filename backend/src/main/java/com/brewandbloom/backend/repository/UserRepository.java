
package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    // Email authentication

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    // Google authentication

    Optional<User> findByGoogleSub(String googleSub);

    boolean existsByGoogleSub(String googleSub);

    // User management

    List<User> findByRole(Role role);

    List<User> findByActiveTrue();

    long countByRole(Role role);

    long countByActiveTrue();
}
