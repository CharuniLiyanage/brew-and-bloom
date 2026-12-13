package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TableDeviceRepository
        extends JpaRepository<TableDevice, UUID> {

    List<TableDevice> findByTable_IdOrderByRegisteredAtDesc(
            UUID tableId
    );

    Optional<TableDevice> findByTable_IdAndStatus(
            UUID tableId,
            TableDeviceStatus status
    );

    Optional<TableDevice> findByIdAndStatus(
            UUID deviceId,
            TableDeviceStatus status
    );

    boolean existsByTable_IdAndStatus(
            UUID tableId,
            TableDeviceStatus status
    );

    long countByStatus(
            TableDeviceStatus status
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT d
            FROM TableDevice d
            WHERE d.id = :deviceId
            """)
    Optional<TableDevice> findByIdForUpdate(
            @Param("deviceId") UUID deviceId
    );
}