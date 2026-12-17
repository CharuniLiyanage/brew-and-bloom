package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.*;
import com.brewandbloom.backend.dto.response.*;
import com.brewandbloom.backend.enums.ReservationStatus;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ReservationService {

    // ==========================================
    // CUSTOMER OPERATIONS
    // ==========================================

    ReservationCreationResponse createReservation(
            CreateReservationRequest request
    );

    List<CustomerReservationResponse> getMyReservations();

    CustomerReservationResponse getMyReservationById(
            UUID reservationId
    );

    CustomerReservationResponse cancelMyReservation(
            UUID reservationId,
            CustomerReservationCancelRequest request
    );

    // ==========================================
    // ADMIN OPERATIONS
    // ==========================================

    List<ReservationResponse> getReservations(
            LocalDate date,
            ReservationStatus status
    );

    ReservationResponse getReservationById(
            UUID reservationId
    );

    ReservationResponse confirmReservation(
            UUID reservationId,
            ReservationDecisionRequest request
    );

    ReservationResponse rejectReservation(
            UUID reservationId,
            ReservationDecisionRequest request
    );

    ReservationResponse cancelReservation(
            UUID reservationId,
            ReservationDecisionRequest request
    );

    ReservationResponse reassignReservation(
            UUID reservationId,
            ReassignReservationRequest request
    );

    ReservationSummaryResponse getSummary(
            LocalDate date
    );

    // ==========================================
    // STAFF OPERATIONS
    // ==========================================

    List<ReservationResponse> getTodayReservations();

    List<ReservationResponse> getUpcomingReservations();

    ReservationResponse checkInReservation(
            UUID reservationId
    );

    ReservationResponse markNoShow(
            UUID reservationId
    );

    // ==========================================
    // AUTOMATIC LIFECYCLE
    // ==========================================

    void processExpiredReservations();

    void processNoShowReservations();
}