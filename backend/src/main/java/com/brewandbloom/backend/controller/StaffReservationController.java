package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.ReservationResponse;

import com.brewandbloom.backend.service.ReservationService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/staff/reservations")
@RequiredArgsConstructor
@PreAuthorize(
        "hasAnyRole('ADMIN','CASHIER','WAITER')"
)
public class StaffReservationController {

    private final ReservationService reservationService;

    // ==========================================
    // GET TODAY'S RESERVATIONS
    // ==========================================

    @GetMapping("/today")
    public ResponseEntity<List<ReservationResponse>>
    getTodayReservations() {

        return ResponseEntity.ok(

                reservationService
                        .getTodayReservations()
        );
    }

    // ==========================================
    // GET UPCOMING RESERVATIONS
    // ==========================================

    @GetMapping("/upcoming")
    public ResponseEntity<List<ReservationResponse>>
    getUpcomingReservations() {

        return ResponseEntity.ok(

                reservationService
                        .getUpcomingReservations()
        );
    }

    // ==========================================
    // CUSTOMER CHECK-IN
    // ==========================================

    @PatchMapping("/{id}/check-in")
    public ResponseEntity<ReservationResponse>
    checkInReservation(

            @PathVariable("id")
            UUID id
    ) {

        return ResponseEntity.ok(

                reservationService
                        .checkInReservation(id)
        );
    }

    // ==========================================
    // MARK RESERVATION AS NO-SHOW
    // ==========================================

    @PatchMapping("/{id}/no-show")
    public ResponseEntity<ReservationResponse>
    markNoShow(

            @PathVariable("id")
            UUID id
    ) {

        return ResponseEntity.ok(

                reservationService
                        .markNoShow(id)
        );
    }
}