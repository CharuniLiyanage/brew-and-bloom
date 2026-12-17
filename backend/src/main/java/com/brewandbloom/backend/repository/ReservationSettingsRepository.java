package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ReservationSettings;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ReservationSettingsRepository
        extends JpaRepository<ReservationSettings, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT s
            FROM ReservationSettings s
            WHERE s.id = :id
            """)
    Optional<ReservationSettings> findByIdForUpdate(
            @Param("id") Long id
    );
}