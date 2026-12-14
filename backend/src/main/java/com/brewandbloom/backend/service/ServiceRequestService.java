package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CreateServiceRequest;
import com.brewandbloom.backend.dto.response.ServiceRequestResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceRequestService {

    ServiceRequestResponse createRequest(
            DevicePrincipal principal,
            UUID sessionId,
            CreateServiceRequest request
    );

    Optional<ServiceRequestResponse> getCurrentRequest(
            DevicePrincipal principal,
            UUID sessionId
    );

    ServiceRequestResponse cancelRequest(
            DevicePrincipal principal,
            UUID sessionId,
            UUID requestId
    );

    List<ServiceRequestResponse> getActiveRequests();

    ServiceRequestResponse acceptRequest(
            UUID requestId
    );

    ServiceRequestResponse completeRequest(
            UUID requestId
    );
}