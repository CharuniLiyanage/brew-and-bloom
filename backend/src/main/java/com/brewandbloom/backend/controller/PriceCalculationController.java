package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;
import com.brewandbloom.backend.service.PriceCalculationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu")
@RequiredArgsConstructor
@PreAuthorize("denyAll()")
public class PriceCalculationController {

    private final PriceCalculationService
            priceCalculationService;

    @PostMapping("/calculate-price")
    public ResponseEntity<PriceCalculationResponse>
    calculatePrice(
            @Valid
            @RequestBody
            PriceCalculationRequest request
    ) {

        PriceCalculationResponse response =
                priceCalculationService.calculatePrice(
                        request
                );

        return ResponseEntity.ok(response);
    }
}
