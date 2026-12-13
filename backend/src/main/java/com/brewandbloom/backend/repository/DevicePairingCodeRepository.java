package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.DevicePairingCode;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DevicePairingCodeRepository
        extends JpaRepository<DevicePairingCode, UUID> {

    List<DevicePairingCode> findByTable_IdOrderByCreatedAtDesc(
            UUID tableId
    );

    @Query("""
            SELECT p
            FROM DevicePairingCode p
            WHERE p.table.id = :tableId
              AND p.usedAt IS NULL
              AND p.revokedAt IS NULL
              AND p.expiresAt > :now
              AND p.failedAttempts < 5
            """)
    List<DevicePairingCode> findUsableCodes(
            @Param("tableId") UUID tableId,
            @Param("now") Instant now
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p
            FROM DevicePairingCode p
            WHERE p.id = :pairingId
            """)
    Optional<DevicePairingCode> findByIdForUpdate(
            @Param("pairingId") UUID pairingId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p
            FROM DevicePairingCode p
            WHERE p.table.id = :tableId
              AND p.usedAt IS NULL
              AND p.revokedAt IS NULL
            """)
    List<DevicePairingCode> findUnconsumedCodesForUpdate(
            @Param("tableId") UUID tableId
    );
}