
package com.brewandbloom.backend.service;

import com.brewandbloom.backend.entity.Reservation;
import com.brewandbloom.backend.enums.ReservationStatus;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.ReservationRepository;
import com.brewandbloom.backend.repository.ReservationSettingsRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.time.Instant;
import java.time.Duration;

import java.util.EnumSet;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TableReservationGuardService {

    private final ReservationRepository reservationRepository;

    private final ReservationSettingsRepository settingsRepository;

    private static final EnumSet<ReservationStatus>
            BLOCKING_STATUSES = EnumSet.of(
            ReservationStatus.PENDING,
            ReservationStatus.CONFIRMED,
            ReservationStatus.CHECKED_IN
    );

    private static final int DEFAULT_DURATION_MINUTES = 90;

    // ==========================================
    // ESTIMATED WALK-IN DURATION
    // ==========================================

    private int getEstimatedDurationMinutes() {

        return settingsRepository.findById(1L)
                .map(settings ->
                        settings.getReservationDurationMinutes()
                )
                .orElse(DEFAULT_DURATION_MINUTES);
    }

    // ==========================================
    // RESERVATION CONFLICT
    // ==========================================

    public boolean hasWalkInConflict(UUID tableId) {

        Instant now = Instant.now();

        Instant estimatedEndAt = now.plus(
                Duration.ofMinutes(
                        getEstimatedDurationMinutes()
                )
        );

        return reservationRepository
                .countOverlappingReservations(
                        tableId,
                        BLOCKING_STATUSES,
                        now,
                        estimatedEndAt
                ) > 0;
    }

    // ==========================================
    // VALIDATE NEW WALK-IN SESSION
    // Caller must already hold the table lock.
    // ==========================================

    @Transactional(propagation = Propagation.MANDATORY)
    public void validateWalkInSession(UUID tableId) {

        if (hasWalkInConflict(tableId)) {

            throw new BusinessRuleException(
                    "This table is reserved for an upcoming "
                            + "booking. Please contact a staff member "
                            + "or use another available table."
            );
        }
    }

    // ==========================================
    // GET UPCOMING BLOCKING RESERVATIONS
    // ==========================================

    private List<Reservation> getBlockingReservations(
            UUID tableId
    ) {

        return reservationRepository
                .findUpcomingReservations(
                        tableId,
                        BLOCKING_STATUSES,
                        Instant.now()
                );
    }

    // ==========================================
    // TABLE DEACTIVATION PROTECTION
    // ==========================================

    @Transactional(propagation = Propagation.MANDATORY)
    public void validateTableDeactivation(UUID tableId) {

        if (!getBlockingReservations(tableId).isEmpty()) {

            throw new BusinessRuleException(
                    "Cannot deactivate this table because "
                            + "it has active or upcoming reservations. "
                            + "Please reassign or resolve them first."
            );
        }
    }

    // ==========================================
    // TABLE MAINTENANCE PROTECTION
    // ==========================================

    @Transactional(propagation = Propagation.MANDATORY)
    public void validateTableMaintenance(UUID tableId) {

        if (!getBlockingReservations(tableId).isEmpty()) {

            throw new BusinessRuleException(
                    "Cannot enable maintenance mode because "
                            + "this table has active or upcoming "
                            + "reservations. Please reassign "
                            + "or resolve them first."
            );
        }
    }

    // ==========================================
    // TABLE CAPACITY PROTECTION
    // ==========================================

    @Transactional(propagation = Propagation.MANDATORY)
    public void validateDeviceRevocation(UUID tableId) {

        if (!getBlockingReservations(tableId).isEmpty()) {

            throw new BusinessRuleException(
                    "Cannot revoke this table device because "
                            + "the table has active or upcoming "
                            + "reservations. Please reassign "
                            + "or resolve them first."
            );
        }
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void validateCapacityChange(
            UUID tableId,
            Integer newCapacity
    ) {

        boolean insufficientCapacity =
                getBlockingReservations(tableId)
                        .stream()
                        .anyMatch(reservation ->
                                reservation.getGuestCount()
                                        > newCapacity
                        );

        if (insufficientCapacity) {

            throw new BusinessRuleException(
                    "Cannot reduce seating capacity because "
                            + "an existing reservation requires "
                            + "more seats."
            );
        }
    }
}
