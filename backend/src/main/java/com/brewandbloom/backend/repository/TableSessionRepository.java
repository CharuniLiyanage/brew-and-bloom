package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.TableSession;
import com.brewandbloom.backend.enums.TableSessionStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TableSessionRepository
        extends JpaRepository<TableSession, UUID> {

    Optional<TableSession> findBySessionNumber(
            String sessionNumber
    );

    boolean existsBySessionNumber(
            String sessionNumber
    );

    List<TableSession> findAllByOrderByStartedAtDesc();

    List<TableSession> findByTable_IdOrderByStartedAtDesc(
            UUID tableId
    );

    List<TableSession> findByStatusOrderByStartedAtDesc(
            TableSessionStatus status
    );

    Optional<TableSession> findByTable_IdAndStatusIn(
            UUID tableId,
            Collection<TableSessionStatus> statuses
    );

    Optional<TableSession> findByDevice_IdAndStatusIn(
            UUID deviceId,
            Collection<TableSessionStatus> statuses
    );

    boolean existsByTable_IdAndStatusIn(
            UUID tableId,
            Collection<TableSessionStatus> statuses
    );

    long countByStatus(
            TableSessionStatus status
    );

    long countByStatusIn(
            Collection<TableSessionStatus> statuses
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT s
            FROM TableSession s
            WHERE s.id = :sessionId
            """)
    Optional<TableSession> findByIdForUpdate(
            @Param("sessionId") UUID sessionId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT s
            FROM TableSession s
            WHERE s.table.id = :tableId
              AND s.status IN :statuses
            """)
    Optional<TableSession> findOpenSessionForUpdate(
            @Param("tableId") UUID tableId,
            @Param("statuses")
            Collection<TableSessionStatus> statuses
    );

    @Query("""
            SELECT s.table.id
            FROM TableSession s
            WHERE s.id = :sessionId
            """)
    List<UUID> findTableIdsBySessionId(
            @Param("sessionId") UUID sessionId
    );

    @Query("""
            SELECT s.device.id
            FROM TableSession s
            WHERE s.id = :sessionId
            """)
    List<UUID> findDeviceIdsBySessionId(
            @Param("sessionId") UUID sessionId
    );
}