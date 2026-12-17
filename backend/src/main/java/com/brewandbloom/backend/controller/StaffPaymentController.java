package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.ConfirmPaymentRequest;
import com.brewandbloom.backend.dto.response.PaymentConfirmationResponse;
import com.brewandbloom.backend.dto.response.PaymentResponse;

import com.brewandbloom.backend.service.StaffPaymentService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/staff/bills/{billId}/payments")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
public class StaffPaymentController {

    private final StaffPaymentService staffPaymentService;

    // ==========================================
    // CONFIRM PAYMENT
    // ==========================================

    @PostMapping
    public ResponseEntity<PaymentConfirmationResponse>
    confirmPayment(

            @PathVariable
            UUID billId,

            @Valid
            @RequestBody
            ConfirmPaymentRequest request

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffPaymentService.confirmPayment(
                                billId,
                                request
                        )
                );
    }

    // ==========================================
    // GET PAYMENT HISTORY
    // ==========================================

    @GetMapping
    public ResponseEntity<List<PaymentResponse>>
    getPayments(

            @PathVariable
            UUID billId

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffPaymentService.getPayments(
                                billId
                        )
                );
    }
}