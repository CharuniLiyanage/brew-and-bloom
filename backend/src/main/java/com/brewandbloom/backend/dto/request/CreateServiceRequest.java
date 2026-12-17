package com.brewandbloom.backend.dto.request;

import com.brewandbloom.backend.enums.ServiceRequestType;

import jakarta.validation.constraints.NotNull;

public record CreateServiceRequest(

        @NotNull(message = "Request type is required")
        ServiceRequestType requestType

) {
}