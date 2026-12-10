
package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    List<User> findByRole(Role role);

    List<User> findByActiveTrue();

    long countByRole(Role role);

    long countByActiveTrue();
}
