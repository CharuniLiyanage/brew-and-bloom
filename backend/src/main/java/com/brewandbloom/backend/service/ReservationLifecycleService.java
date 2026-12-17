package com.brewandbloom.backend.service;

import com.brewandbloom.backend.entity.Reservation;
import com.brewandbloom.backend.entity.TableSession;
import com.brewandbloom.backend.enums.ReservationStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.ReservationRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(propagation = Propagation.MANDATORY)
public class ReservationLifecycleService {

    private final ReservationRepository reservationRepository;

    private final EntityManager entityManager;

    // ==========================================
    // COMPLETE RESERVATION AFTER PAYMENT
    // ==========================================

    public void completeReservation(
            TableSession session,
            Instant completedAt
    ) {

        if (session.getStatus()
                != TableSessionStatus.CLOSED) {

            throw new BusinessRuleException(
                    "Session must be closed before "
                            + "completing the reservation"
            );
        }

        Optional<Reservation> linkedReservation =
                findLinkedReservationForUpdate(session);

        // Walk-in session: no reservation to update.

        if (linkedReservation.isEmpty()) {
            return;
        }

        Reservation reservation =
                linkedReservation.get();

        // Idempotent operation.

        if (reservation.getStatus()
                == ReservationStatus.COMPLETED) {
            return;
        }

        if (reservation.getStatus()
                != ReservationStatus.CHECKED_IN) {

            throw new BusinessRuleException(
                    "Linked reservation is not checked in"
            );
        }

        reservation.setStatus(
                ReservationStatus.COMPLETED
        );

        reservation.setCompletedAt(completedAt);

        reservationRepository.saveAndFlush(
                reservation
        );
    }

    // ==========================================
    // CANCEL RESERVATION WITH TABLE SESSION
    // ==========================================

    public void cancelLinkedReservation(
            TableSession session,
            Instant cancelledAt
    ) {

        if (session.getStatus()
                != TableSessionStatus.CANCELLED) {

            throw new BusinessRuleException(
                    "Session must be cancelled before "
                            + "cancelling the reservation"
            );
        }

        Optional<Reservation> linkedReservation =
                findLinkedReservationForUpdate(session);

        // Walk-in session: no reservation to update.

        if (linkedReservation.isEmpty()) {
            return;
        }

        Reservation reservation =
                linkedReservation.get();

        if (reservation.getStatus()
                == ReservationStatus.CANCELLED) {
            return;
        }

        if (reservation.getStatus()
                != ReservationStatus.CHECKED_IN) {

            throw new BusinessRuleException(
                    "Linked reservation cannot be cancelled"
            );
        }

        reservation.setStatus(
                ReservationStatus.CANCELLED
        );

        reservation.setCancelledAt(cancelledAt);

        reservation.setCancellationReason(
                "Customer table session was cancelled"
        );

        reservationRepository.saveAndFlush(
                reservation
        );
    }

    // ==========================================
    // FIND AND LOCK LINKED RESERVATION
    //
    // Caller must already hold table/session locks.
    // ==========================================

    private Optional<Reservation>
    findLinkedReservationForUpdate(
            TableSession session
    ) {

        Optional<Reservation> existing =
                reservationRepository
                        .findByTableSession_Id(
                                session.getId()
                        );

        if (existing.isEmpty()) {
            return Optional.empty();
        }

        Reservation reservation =
                reservationRepository
                        .findByIdForUpdate(
                                existing.get().getId()
                        )
                        .orElseThrow(() ->
                                new BusinessRuleException(
                                        "Linked reservation not found"
                                )
                        );

        entityManager.refresh(
                reservation,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (reservation.getTableSession() == null

                || !reservation.getTableSession()
                .getId()
                .equals(session.getId())

                || !reservation.getTable()
                .getId()
                .equals(session.getTable().getId())) {

            throw new BusinessRuleException(
                    "Reservation session ownership mismatch"
            );
        }

        return Optional.of(reservation);
    }
}