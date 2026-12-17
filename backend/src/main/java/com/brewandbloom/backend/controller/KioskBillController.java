package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.BillResponse;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.KioskBillService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk/bills")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskBillController {

    private final KioskBillService kioskBillService;

    // ==========================================
    // REQUEST BILL
    // ==========================================

    @PostMapping("/request")
    public ResponseEntity<BillResponse> requestBill(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @RequestParam
            UUID sessionId

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskBillService.requestBill(
                                principal,
                                sessionId
                        )
                );
    }

    // ==========================================
    // GET CURRENT BILL
    // ==========================================

    @GetMapping("/current")
    public ResponseEntity<BillResponse> getCurrentBill(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @RequestParam
            UUID sessionId

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        kioskBillService.getCurrentBill(
                                principal,
                                sessionId
                        )
                );
    }
}