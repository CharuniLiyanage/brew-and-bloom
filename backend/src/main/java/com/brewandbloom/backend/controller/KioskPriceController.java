package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.KioskPriceService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/kiosk")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TABLE_DEVICE')")
public class KioskPriceController {

    private final KioskPriceService kioskPriceService;

    @PostMapping("/calculate-price")
    public ResponseEntity<PriceCalculationResponse>
    calculatePrice(
            @AuthenticationPrincipal DevicePrincipal principal,
            @RequestParam UUID sessionId,
            @Valid @RequestBody PriceCalculationRequest request
    ) {

        PriceCalculationResponse response =
                kioskPriceService.calculatePrice(
                        principal,
                        sessionId,
                        request
                );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(response);
    }
}