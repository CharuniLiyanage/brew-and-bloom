package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.BillResponse;
import com.brewandbloom.backend.enums.BillStatus;
import com.brewandbloom.backend.service.StaffBillService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/staff/bills")
@RequiredArgsConstructor
@PreAuthorize(
        "hasAnyRole('ADMIN', 'CASHIER', 'BARISTA', 'WAITER')"
)
public class StaffBillController {

    private final StaffBillService staffBillService;

    // ==========================================
    // GET ALL BILLS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<BillResponse>> getBills(

            @RequestParam(required = false)
            BillStatus status

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffBillService.getBills(
                                status
                        )
                );
    }

    // ==========================================
    // GET BILL DETAILS
    // ==========================================

    @GetMapping("/{billId}")
    public ResponseEntity<BillResponse> getBill(

            @PathVariable
            UUID billId

    ) {

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(
                        staffBillService.getBill(
                                billId
                        )
                );
    }
}