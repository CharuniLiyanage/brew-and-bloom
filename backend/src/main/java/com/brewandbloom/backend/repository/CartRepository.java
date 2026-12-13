package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Cart;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CartRepository
        extends JpaRepository<Cart, UUID> {

    Optional<Cart> findByUser_Id(UUID userId);

    boolean existsByUser_Id(UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT c
            FROM Cart c
            WHERE c.user.id = :userId
            """)
    Optional<Cart> findByUserIdForUpdate(
            @Param("userId") UUID userId
    );

    Optional<Cart> findByTableSession_Id(
            UUID sessionId
    );

    boolean existsByTableSession_Id(
            UUID sessionId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT c
            FROM Cart c
            WHERE c.tableSession.id = :sessionId
            """)
    Optional<Cart> findBySessionIdForUpdate(
            @Param("sessionId") UUID sessionId
    );
}