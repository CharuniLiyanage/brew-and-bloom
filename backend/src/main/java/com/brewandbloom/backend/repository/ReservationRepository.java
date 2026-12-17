package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Reservation;
import com.brewandbloom.backend.enums.ReservationStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReservationRepository
        extends JpaRepository<Reservation, UUID> {

    Optional<Reservation> findByReservationReference(
            String reservationReference
    );

    Optional<Reservation> findByAccessTokenHash(
            String accessTokenHash
    );

    boolean existsByReservationReference(
            String reservationReference
    );

    List<Reservation> findAllByOrderByStartAtAsc();

    List<Reservation> findByStatusOrderByStartAtAsc(
            ReservationStatus status
    );

    List<Reservation>
    findByCustomer_IdOrderByStartAtDesc(
            UUID customerId
    );

    Optional<Reservation> findByTableSession_Id(
            UUID sessionId
    );

    long countByStatus(
            ReservationStatus status
    );

    // ==========================================
    // RESERVATION LOCK
    // ==========================================

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT r
            FROM Reservation r
            WHERE r.id = :reservationId
            """)
    Optional<Reservation> findByIdForUpdate(
            @Param("reservationId")
            UUID reservationId
    );

    // ==========================================
    // OVERLAPPING RESERVATIONS
    // ==========================================

    @Query("""
            SELECT COUNT(r)
            FROM Reservation r
            WHERE r.table.id = :tableId
              AND r.status IN :statuses
              AND r.startAt < :endAt
              AND r.endAt > :startAt
            """)
    long countOverlappingReservations(
            @Param("tableId")
            UUID tableId,

            @Param("statuses")
            Collection<ReservationStatus> statuses,

            @Param("startAt")
            Instant startAt,

            @Param("endAt")
            Instant endAt
    );

    // Used when updating an existing reservation

    @Query("""
            SELECT COUNT(r)
            FROM Reservation r
            WHERE r.table.id = :tableId
              AND r.id <> :reservationId
              AND r.status IN :statuses
              AND r.startAt < :endAt
              AND r.endAt > :startAt
            """)
    long countOverlappingReservationsExcluding(
            @Param("tableId")
            UUID tableId,

            @Param("reservationId")
            UUID reservationId,

            @Param("statuses")
            Collection<ReservationStatus> statuses,

            @Param("startAt")
            Instant startAt,

            @Param("endAt")
            Instant endAt
    );

    // ==========================================
    // RESERVATIONS BY DATE RANGE
    // ==========================================

    @Query("""
            SELECT r
            FROM Reservation r
            WHERE r.startAt >= :from
              AND r.startAt < :to
            ORDER BY r.startAt ASC
            """)
    List<Reservation> findReservationsBetween(
            @Param("from") Instant from,
            @Param("to") Instant to
    );

    // ==========================================
    // TABLE RESERVATIONS
    // ==========================================

    @Query("""
            SELECT r
            FROM Reservation r
            WHERE r.table.id = :tableId
              AND r.status IN :statuses
              AND r.endAt > :now
            ORDER BY r.startAt ASC
            """)
    List<Reservation> findUpcomingReservations(
            @Param("tableId")
            UUID tableId,

            @Param("statuses")
            Collection<ReservationStatus> statuses,

            @Param("now")
            Instant now
    );

    // ==========================================
    // CURRENT RESERVED TABLE
    // ==========================================

    @Query("""
            SELECT r
            FROM Reservation r
            WHERE r.table.id = :tableId
              AND r.status IN :statuses
              AND r.startAt <= :now
              AND r.endAt > :now
            ORDER BY r.startAt ASC
            """)
    List<Reservation> findCurrentReservations(
            @Param("tableId")
            UUID tableId,

            @Param("statuses")
            Collection<ReservationStatus> statuses,

            @Param("now")
            Instant now
    );

    // ==========================================
    // PENDING RESERVATION EXPIRATION
    // ==========================================

    List<Reservation>
    findByStatusAndExpiresAtLessThanEqual(
            ReservationStatus status,
            Instant expiresAt
    );

    // ==========================================
    // NO-SHOW RESERVATIONS
    // ==========================================

    List<Reservation>
    findByStatusAndStartAtLessThanEqual(
            ReservationStatus status,
            Instant startAt
    );

    // Scalar-only projection: no customer data or lazy entity loading.
    interface BlockingReservationWindow {
        UUID getTableId();
        Instant getStartAt();
        Instant getEndAt();
    }

    // Include intervals that intersect the entire requested opening-hours range.
    @Query("""
            SELECT r.table.id AS tableId,
                   r.startAt AS startAt,
                   r.endAt AS endAt
            FROM Reservation r
            WHERE r.table.id IN :tableIds
              AND r.status IN :statuses
              AND r.startAt < :endAt
              AND r.endAt > :startAt
            """)
    List<BlockingReservationWindow> findBlockingReservationWindows(
            @Param("tableIds") Collection<UUID> tableIds,
            @Param("statuses") Collection<ReservationStatus> statuses,
            @Param("startAt") Instant startAt,
            @Param("endAt") Instant endAt
    );
}
