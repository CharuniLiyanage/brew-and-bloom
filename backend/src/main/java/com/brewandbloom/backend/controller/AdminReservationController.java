package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.*;
import com.brewandbloom.backend.dto.response.*;

import com.brewandbloom.backend.enums.ReservationStatus;

import com.brewandbloom.backend.service.ReservationService;
import com.brewandbloom.backend.service.ReservationSettingsService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/reservations")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminReservationController {

    private final ReservationService reservationService;

    private final ReservationSettingsService settingsService;

    // ==========================================
    // GET ALL RESERVATIONS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<ReservationResponse>>
    getReservations(

            @RequestParam(
                    name = "date",
                    required = false
            )
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate date,

            @RequestParam(
                    name = "status",
                    required = false
            )
            ReservationStatus status
    ) {

        return ResponseEntity.ok(

                reservationService.getReservations(
                        date,
                        status
                )
        );
    }

    // ==========================================
    // GET RESERVATION DETAILS
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<ReservationResponse>
    getReservationById(

            @PathVariable("id")
            UUID id
    ) {

        return ResponseEntity.ok(

                reservationService
                        .getReservationById(id)
        );
    }

    // ==========================================
    // GET RESERVATION SUMMARY
    // ==========================================

    @GetMapping("/summary")
    public ResponseEntity<ReservationSummaryResponse>
    getSummary(

            @RequestParam(
                    name = "date",
                    required = false
            )
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate date
    ) {

        return ResponseEntity.ok(

                reservationService.getSummary(date)
        );
    }

    // ==========================================
    // CONFIRM RESERVATION
    // ==========================================

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<ReservationResponse>
    confirmReservation(

            @PathVariable("id")
            UUID id,

            @Valid
            @RequestBody(required = false)
            ReservationDecisionRequest request
    ) {

        return ResponseEntity.ok(

                reservationService
                        .confirmReservation(
                                id,
                                request
                        )
        );
    }

    // ==========================================
    // REJECT RESERVATION
    // ==========================================

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ReservationResponse>
    rejectReservation(

            @PathVariable("id")
            UUID id,

            @Valid
            @RequestBody(required = false)
            ReservationDecisionRequest request
    ) {

        return ResponseEntity.ok(

                reservationService
                        .rejectReservation(
                                id,
                                request
                        )
        );
    }

    // ==========================================
    // CANCEL RESERVATION
    // ==========================================

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ReservationResponse>
    cancelReservation(

            @PathVariable("id")
            UUID id,

            @Valid
            @RequestBody(required = false)
            ReservationDecisionRequest request
    ) {

        return ResponseEntity.ok(

                reservationService
                        .cancelReservation(
                                id,
                                request
                        )
        );
    }

    // ==========================================
    // REASSIGN RESERVED TABLE
    // ==========================================

    @PatchMapping("/{id}/reassign")
    public ResponseEntity<ReservationResponse>
    reassignReservation(

            @PathVariable("id")
            UUID id,

            @Valid
            @RequestBody
            ReassignReservationRequest request
    ) {

        return ResponseEntity.ok(

                reservationService
                        .reassignReservation(
                                id,
                                request
                        )
        );
    }

    // ==========================================
    // GET RESERVATION SETTINGS
    // ==========================================

    @GetMapping("/settings")
    public ResponseEntity<ReservationSettingsResponse>
    getSettings() {

        return ResponseEntity.ok(

                settingsService.getSettings()
        );
    }

    // ==========================================
    // UPDATE RESERVATION SETTINGS
    // ==========================================

    @PutMapping("/settings")
    public ResponseEntity<ReservationSettingsResponse>
    updateSettings(

            @Valid
            @RequestBody
            ReservationSettingsRequest request
    ) {

        return ResponseEntity.ok(

                settingsService.updateSettings(request)
        );
    }
}