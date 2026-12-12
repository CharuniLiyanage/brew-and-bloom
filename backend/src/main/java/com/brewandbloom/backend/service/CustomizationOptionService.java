package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CustomizationOptionRequest;
import com.brewandbloom.backend.dto.response.CustomizationOptionResponse;

import java.util.List;
import java.util.UUID;

public interface CustomizationOptionService {

    CustomizationOptionResponse createOption(
            UUID groupId,
            CustomizationOptionRequest request
    );

    CustomizationOptionResponse updateOption(
            UUID groupId,
            UUID optionId,
            CustomizationOptionRequest request
    );

    CustomizationOptionResponse getOptionById(
            UUID groupId,
            UUID optionId
    );

    List<CustomizationOptionResponse> getAllOptions(
            UUID groupId
    );

    List<CustomizationOptionResponse> getAvailableOptions(
            UUID groupId
    );

    CustomizationOptionResponse activateOption(
            UUID groupId,
            UUID optionId
    );

    CustomizationOptionResponse deactivateOption(
            UUID groupId,
            UUID optionId
    );

    CustomizationOptionResponse updateAvailability(
            UUID groupId,
            UUID optionId,
            boolean available
    );

    CustomizationOptionResponse updateDefaultStatus(
            UUID groupId,
            UUID optionId,
            boolean defaultOption
    );
}