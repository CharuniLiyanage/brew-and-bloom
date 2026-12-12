package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;

public interface PriceCalculationService {

    PriceCalculationResponse calculatePrice(
            PriceCalculationRequest request
    );


}