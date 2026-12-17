package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.*;
import com.brewandbloom.backend.dto.response.*;

import com.brewandbloom.backend.service.ReservationService;
import com.brewandbloom.backend.service.ReservationSettingsService;
import com.brewandbloom.backend.service.ReservationAvailabilityService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/customer/reservations")
@RequiredArgsConstructor
@Validated
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerReservationController {

    private final ReservationService reservationService;

    private final ReservationSettingsService settingsService;

    private final ReservationAvailabilityService availabilityService;

    // ==========================================
    // RESERVATION SETTINGS
    // ==========================================

    @GetMapping("/settings")
    public ResponseEntity<Map<String, Object>> getSettings() {

        ReservationSettingsResponse settings =
                settingsService.getSettings();

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        Map.ofEntries(

                                Map.entry(
                                        "reservationEnabled",
                                        settings.reservationEnabled()
                                ),

                                Map.entry(
                                        "openingTime",
                                        settings.openingTime()
                                ),

                                Map.entry(
                                        "closingTime",
                                        settings.closingTime()
                                ),

                                Map.entry(
                                        "reservationDurationMinutes",
                                        settings.reservationDurationMinutes()
                                ),

                                Map.entry(
                                        "slotIntervalMinutes",
                                        settings.slotIntervalMinutes()
                                ),

                                Map.entry(
                                        "advanceBookingDays",
                                        settings.advanceBookingDays()
                                ),

                                Map.entry(
                                        "minimumAdvanceMinutes",
                                        settings.minimumAdvanceMinutes()
                                ),

                                Map.entry(
                                        "lateArrivalMinutes",
                                        settings.lateArrivalMinutes()
                                ),

                                Map.entry(
                                        "maximumGuests",
                                        settings.maximumGuests()
                                ),

                                Map.entry(
                                        "autoConfirm",
                                        settings.autoConfirm()
                                ),

                                Map.entry(
                                        "timeZone",
                                        settings.timeZone()
                                )
                        )
                );
    }

    // ==========================================
    // CHECK TABLE AVAILABILITY
    // ==========================================

    @GetMapping("/availability")
    public ResponseEntity<ReservationAvailabilityResponse>
    getAvailability(

            @RequestParam("date")
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate date,

            @RequestParam("guestCount")
            @Min(1)
            @Max(20)
            Integer guestCount
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        availabilityService.getAvailability(
                                date,
                                guestCount
                        )
                );
    }

    // ==========================================
    // CREATE RESERVATION
    // ==========================================

    @PostMapping
    public ResponseEntity<ReservationCreationResponse>
    createReservation(

            @Valid
            @RequestBody
            CreateReservationRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .cacheControl(CacheControl.noStore())
                .body(
                        reservationService
                                .createReservation(request)
                );
    }

    // ==========================================
    // GET MY RESERVATIONS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<CustomerReservationResponse>>
    getMyReservations() {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        reservationService.getMyReservations()
                );
    }

    // ==========================================
    // GET MY RESERVATION DETAILS
    // ==========================================

    @GetMapping("/{reservationId}")
    public ResponseEntity<CustomerReservationResponse>
    getMyReservationById(

            @PathVariable("reservationId")
            UUID reservationId
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        reservationService
                                .getMyReservationById(
                                        reservationId
                                )
                );
    }

    // ==========================================
    // CANCEL MY RESERVATION
    // ==========================================

    @PatchMapping("/{reservationId}/cancel")
    public ResponseEntity<CustomerReservationResponse>
    cancelMyReservation(

            @PathVariable("reservationId")
            UUID reservationId,

            @Valid
            @RequestBody(required = false)
            CustomerReservationCancelRequest request
    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        reservationService
                                .cancelMyReservation(
                                        reservationId,
                                        request
                                )
                );
    }
}