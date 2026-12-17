package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.Role;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.Optional;
import java.util.UUID;

public interface AdminAccountRepository extends Repository<User, UUID> {

    @Query("""
            SELECT u FROM User u
            WHERE u.role IN :roles
                AND (:allStatuses = TRUE OR u.active = :active)
                AND (:term = ''
                    OR LOCATE(:term, LOWER(CONCAT(CONCAT(u.firstName, ' '), u.lastName))) > 0
                    OR LOCATE(:term, LOWER(u.email)) > 0
                    OR LOCATE(:term, LOWER(COALESCE(u.phoneNumber, ''))) > 0)
            """)
    Page<User> search(
            @Param("roles") Collection<Role> roles,
            @Param("allStatuses") boolean allStatuses,
            @Param("active") boolean active,
            @Param("term") String term,
            Pageable pageable
    );

    Optional<User> findByIdAndRoleIn(UUID id, Collection<Role> roles);

    long countByRoleIn(Collection<Role> roles);

    long countByRoleInAndActiveTrue(Collection<Role> roles);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findForUpdate(@Param("id") UUID id);
}
