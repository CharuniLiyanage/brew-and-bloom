package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CreateServiceRequest;
import com.brewandbloom.backend.dto.response.ServiceRequestResponse;

import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.ServiceRequest;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.TableSession;
import com.brewandbloom.backend.entity.User;

import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.enums.ServiceRequestStatus;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.ServiceRequestRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;
import com.brewandbloom.backend.repository.UserRepository;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.ServiceRequestService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class ServiceRequestServiceImpl
        implements ServiceRequestService {

    private final ServiceRequestRepository requestRepository;

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final UserRepository userRepository;

    private static final EnumSet<TableSessionStatus>
            OPEN_SESSIONS = EnumSet.of(
            TableSessionStatus.ACTIVE,
            TableSessionStatus.BILL_REQUESTED
    );

    private static final EnumSet<ServiceRequestStatus>
            ACTIVE_REQUESTS = EnumSet.of(
            ServiceRequestStatus.PENDING,
            ServiceRequestStatus.ACCEPTED
    );

    private static final EnumSet<Role>
            STAFF_ROLES = EnumSet.of(
            Role.ADMIN,
            Role.CASHIER,
            Role.BARISTA,
            Role.WAITER
    );

    // ==========================================
    // CUSTOMER: CREATE SERVICE REQUEST
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public ServiceRequestResponse createRequest(
            DevicePrincipal principal,
            UUID sessionId,
            CreateServiceRequest request
    ) {

        TableSession session =
                lockKioskSession(principal, sessionId);

        if (request == null
                || request.requestType() == null) {

            throw new BusinessRuleException(
                    "Request type is required"
            );
        }

        Optional<ServiceRequest> existing =
                requestRepository
                        .findByTableSession_IdAndStatusIn(
                                session.getId(),
                                ACTIVE_REQUESTS
                        );

        if (existing.isPresent()) {

            ServiceRequest activeRequest = existing.get();

            if (activeRequest.getRequestType()
                    != request.requestType()) {

                throw new BusinessRuleException(
                        "You already have an active "
                                + "service request"
                );
            }

            return mapResponse(activeRequest);
        }

        ServiceRequest serviceRequest =
                new ServiceRequest();

        serviceRequest.setTableSession(session);

        serviceRequest.setRequestType(
                request.requestType()
        );

        serviceRequest.setStatus(
                ServiceRequestStatus.PENDING
        );

        ServiceRequest saved =
                requestRepository.saveAndFlush(
                        serviceRequest
                );

        return mapResponse(saved);
    }

    // ==========================================
    // CUSTOMER: GET LATEST REQUEST
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public Optional<ServiceRequestResponse>
    getCurrentRequest(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session =
                lockKioskSession(principal, sessionId);

        return requestRepository
                .findFirstByTableSession_IdOrderByCreatedAtDesc(
                        session.getId()
                )
                .map(this::mapResponse);
    }

    // ==========================================
    // CUSTOMER: CANCEL PENDING REQUEST
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public ServiceRequestResponse cancelRequest(
            DevicePrincipal principal,
            UUID sessionId,
            UUID requestId
    ) {

        TableSession session =
                lockKioskSession(principal, sessionId);

        ServiceRequest request = lockRequest(requestId);

        if (!request.getTableSession().getId()
                .equals(session.getId())) {

            throw new ResourceNotFoundException(
                    "Service request not found"
            );
        }

        if (request.getStatus()
                == ServiceRequestStatus.CANCELLED) {

            return mapResponse(request);
        }

        if (request.getStatus()
                != ServiceRequestStatus.PENDING) {

            throw new BusinessRuleException(
                    "Only pending requests can be cancelled"
            );
        }

        request.setStatus(
                ServiceRequestStatus.CANCELLED
        );

        return mapResponse(
                requestRepository.saveAndFlush(request)
        );
    }

    // ==========================================
    // STAFF: GET ACTIVE REQUESTS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize(
            "hasAnyRole('ADMIN','CASHIER','BARISTA','WAITER')"
    )
    public List<ServiceRequestResponse>
    getActiveRequests() {

        getAuthenticatedStaff();

        return requestRepository
                .findByStatusInAndTableSession_StatusInOrderByCreatedAtAsc(
                        ACTIVE_REQUESTS,
                        OPEN_SESSIONS
                )
                .stream()
                .map(this::mapResponse)
                .toList();
    }

    // ==========================================
    // STAFF: ACCEPT REQUEST
    // ==========================================

    @Override
    @PreAuthorize(
            "hasAnyRole('ADMIN','CASHIER','BARISTA','WAITER')"
    )
    public ServiceRequestResponse acceptRequest(
            UUID requestId
    ) {

        User staff = getAuthenticatedStaff();

        ServiceRequest request =
                lockStaffRequest(requestId);

        if (request.getStatus()
                == ServiceRequestStatus.ACCEPTED
                && request.getAcceptedBy() != null
                && request.getAcceptedBy().getId()
                .equals(staff.getId())) {

            return mapResponse(request);
        }

        if (request.getStatus()
                != ServiceRequestStatus.PENDING) {

            throw new BusinessRuleException(
                    "This request is no longer pending"
            );
        }

        request.setStatus(
                ServiceRequestStatus.ACCEPTED
        );

        request.setAcceptedBy(staff);

        request.setAcceptedAt(Instant.now());

        return mapResponse(
                requestRepository.saveAndFlush(request)
        );
    }

    // ==========================================
    // STAFF: COMPLETE REQUEST
    // ==========================================

    @Override
    @PreAuthorize(
            "hasAnyRole('ADMIN','CASHIER','BARISTA','WAITER')"
    )
    public ServiceRequestResponse completeRequest(
            UUID requestId
    ) {

        User staff = getAuthenticatedStaff();

        ServiceRequest request =
                lockStaffRequest(requestId);

        if (request.getStatus()
                != ServiceRequestStatus.ACCEPTED
                && request.getStatus()
                != ServiceRequestStatus.COMPLETED) {

            throw new BusinessRuleException(
                    "Accept the request before completing it"
            );
        }

        if (staff.getRole() != Role.ADMIN
                && (request.getAcceptedBy() == null
                || !request.getAcceptedBy().getId()
                .equals(staff.getId()))) {

            throw new AccessDeniedException(
                    "Only the assigned staff member "
                            + "or an administrator "
                            + "can complete this request"
            );
        }

        if (request.getStatus()
                == ServiceRequestStatus.COMPLETED) {

            return mapResponse(request);
        }

        request.setStatus(
                ServiceRequestStatus.COMPLETED
        );

        request.setCompletedAt(Instant.now());

        return mapResponse(
                requestRepository.saveAndFlush(request)
        );
    }

    // ==========================================
    // KIOSK SESSION SECURITY
    // ==========================================

    private TableSession lockKioskSession(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        if (principal == null) {

            throw new BadCredentialsException(
                    "Device authentication required"
            );
        }

        CafeTable table =
                lockTable(principal.tableId());

        TableDevice device =
                lockDevice(principal.deviceId());

        if (device.getStatus()
                != TableDeviceStatus.ACTIVE
                || !device.getTable().getId()
                .equals(table.getId())) {

            throw new BadCredentialsException(
                    "Invalid device assignment"
            );
        }

        if (!table.isActive()
                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            throw new BusinessRuleException(
                    "This table is currently unavailable"
            );
        }

        TableSession session =
                sessionRepository
                        .findOpenSessionForUpdate(
                                table.getId(),
                                OPEN_SESSIONS
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "No open session found"
                                )
                        );

        if (!session.getId().equals(sessionId)
                || !session.getDevice().getId()
                .equals(device.getId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        return session;
    }

    // ==========================================
    // STAFF REQUEST LOCKING
    // ==========================================

    private ServiceRequest lockStaffRequest(
            UUID requestId
    ) {

        UUID sessionId = requestRepository
                .findSessionIdByRequestId(requestId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Service request not found"
                        )
                );

        List<UUID> tableIds =
                sessionRepository
                        .findTableIdsBySessionId(sessionId);

        List<UUID> deviceIds =
                sessionRepository
                        .findDeviceIdsBySessionId(sessionId);

        if (tableIds.isEmpty()
                || deviceIds.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Table session not found"
            );
        }

        UUID tableId = tableIds.getFirst();

        UUID deviceId = deviceIds.getFirst();

        lockTable(tableId);

        lockDevice(deviceId);

        TableSession session =
                sessionRepository
                        .findByIdForUpdate(sessionId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Session not found"
                                )
                        );

        if (!session.getTable().getId().equals(tableId)
                || !session.getDevice().getId()
                .equals(deviceId)) {

            throw new BusinessRuleException(
                    "Session ownership mismatch"
            );
        }

        if (!session.isOpen()) {

            throw new BusinessRuleException(
                    "This table session has ended"
            );
        }

        ServiceRequest request =
                lockRequest(requestId);

        if (!request.getTableSession().getId()
                .equals(session.getId())) {

            throw new ResourceNotFoundException(
                    "Service request not found"
            );
        }

        return request;
    }

    // ==========================================
    // LOCK HELPERS
    // ==========================================

    private CafeTable lockTable(UUID tableId) {

        return tableRepository
                .findByIdForUpdate(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );
    }

    private TableDevice lockDevice(UUID deviceId) {

        return deviceRepository
                .findByIdForUpdate(deviceId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Device not found"
                        )
                );
    }

    private ServiceRequest lockRequest(UUID requestId) {

        return requestRepository
                .findByIdForUpdate(requestId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Service request not found"
                        )
                );
    }

    // ==========================================
    // STAFF AUTHENTICATION
    // ==========================================

    private User getAuthenticatedStaff() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new AccessDeniedException(
                    "Staff authentication required"
            );
        }

        User staff = userRepository
                .findByEmailIgnoreCase(
                        authentication.getName()
                )
                .orElseThrow(() ->
                        new AccessDeniedException(
                                "Staff account not found"
                        )
                );

        if (!staff.isActive()
                || !STAFF_ROLES.contains(staff.getRole())) {

            throw new AccessDeniedException(
                    "Staff permission denied"
            );
        }

        return staff;
    }

    // ==========================================
    // RESPONSE MAPPER
    // ==========================================

    private ServiceRequestResponse mapResponse(
            ServiceRequest request
    ) {

        TableSession session =
                request.getTableSession();

        User staff = request.getAcceptedBy();

        return new ServiceRequestResponse(

                request.getId(),

                session.getId(),

                session.getTable().getTableNumber(),

                request.getRequestType(),

                request.getStatus(),

                staff == null
                        ? null
                        : staff.getFirstName(),

                request.getCreatedAt(),

                request.getAcceptedAt(),

                request.getCompletedAt()
        );
    }
}