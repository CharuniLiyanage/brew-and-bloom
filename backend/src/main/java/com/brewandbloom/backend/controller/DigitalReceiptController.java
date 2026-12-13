
package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.DigitalReceiptResponse;
import com.brewandbloom.backend.dto.response.ReceiptAccessResponse;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.DigitalReceiptService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DigitalReceiptController {

    private final DigitalReceiptService receiptService;

    // ==========================================
    // KIOSK: ISSUE RECEIPT LINK
    // ==========================================

    @PostMapping(
            "/kiosk/sessions/{sessionId}/receipt-access"
    )
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public ResponseEntity<ReceiptAccessResponse>
    issueReceiptAccess(

            @AuthenticationPrincipal
            DevicePrincipal principal,

            @PathVariable UUID sessionId

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header("Referrer-Policy", "no-referrer")
                .body(
                        receiptService.issueReceiptAccess(
                                principal,
                                sessionId
                        )
                );
    }

    // ==========================================
    // PUBLIC: VIEW PAID RECEIPT
    // ==========================================

    @GetMapping("/receipts")
    @PreAuthorize("permitAll()")
    public ResponseEntity<DigitalReceiptResponse>
    getReceipt(

            @RequestHeader(
                    value = "Authorization",
                    required = false
            )
            String authorization

    ) {

        String token = authorization != null
                && authorization.startsWith("Receipt ")
                ? authorization.substring(8)
                : null;

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header("Referrer-Policy", "no-referrer")
                .header(
                        "X-Robots-Tag",
                        "noindex, nofollow, noarchive"
                )
                .body(
                        receiptService.getReceipt(token)
                );
    }
}
