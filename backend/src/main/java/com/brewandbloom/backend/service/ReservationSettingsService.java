package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.ReservationSettingsRequest;
import com.brewandbloom.backend.dto.response.ReservationSettingsResponse;
import com.brewandbloom.backend.entity.ReservationSettings;

public interface ReservationSettingsService {

    ReservationSettingsResponse getSettings();

    ReservationSettingsResponse updateSettings(
            ReservationSettingsRequest request
    );

    ReservationSettings getCurrentSettings();
}