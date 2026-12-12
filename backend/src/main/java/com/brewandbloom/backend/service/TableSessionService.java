package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.StartTableSessionRequest;
import com.brewandbloom.backend.dto.response.TableSessionResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TableSessionService {

    TableSessionResponse startSession(
            DevicePrincipal principal,
            StartTableSessionRequest request
    );

    Optional<TableSessionResponse> getCurrentSession(
            DevicePrincipal principal
    );

    TableSessionResponse cancelSession(
            DevicePrincipal principal,
            UUID sessionId
    );

    List<TableSessionResponse> getAllSessions();

    List<TableSessionResponse> getOpenSessions();

    TableSessionResponse getSessionById(UUID sessionId);
}