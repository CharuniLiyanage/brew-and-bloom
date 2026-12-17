package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.StartTableSessionRequest;
import com.brewandbloom.backend.dto.response.TableSessionResponse;

import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.TableSession;

import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;
import com.brewandbloom.backend.repository.CartRepository;
import com.brewandbloom.backend.repository.OrderRepository;
import com.brewandbloom.backend.repository.BillRepository;
import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.enums.BillStatus;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.TableSessionService;
import com.brewandbloom.backend.service.TableReservationGuardService;
import com.brewandbloom.backend.service.ReservationLifecycleService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TableSessionServiceImpl
        implements TableSessionService {

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final CartRepository cartRepository;

    private final OrderRepository orderRepository;

    private final BillRepository billRepository;

    private final CartServiceImpl cartOperations;

    private final TableReservationGuardService reservationGuard;

    private final ReservationLifecycleService reservationLifecycleService;

    private static final EnumSet<TableSessionStatus>
            OPEN_STATUSES = EnumSet.of(
            TableSessionStatus.ACTIVE,
            TableSessionStatus.BILL_REQUESTED
    );

    private static final ZoneId CAFE_ZONE =
            ZoneId.of("Asia/Colombo");

    // ==========================================
    // START SESSION
    // ==========================================

    @Override
    @Transactional
    public TableSessionResponse startSession(
            DevicePrincipal principal,
            StartTableSessionRequest request
    ) {

        CafeTable table = lockTable(
                principal.tableId()
        );

        TableDevice device = lockDevice(principal);

        validateTableAvailability(table);

        Integer guestCount = request.guestCount();

        if (guestCount == null
                || guestCount < 1
                || guestCount > table.getSeatingCapacity()) {

            throw new BusinessRuleException(
                    "Guest count must be between 1 and "
                            + table.getSeatingCapacity()
            );
        }

        Optional<TableSession> existingSession =
                sessionRepository.findOpenSessionForUpdate(
                        table.getId(),
                        OPEN_STATUSES
                );

        if (existingSession.isPresent()) {

            TableSession session = existingSession.get();

            if (!session.getDevice().getId()
                    .equals(device.getId())) {

                throw new BusinessRuleException(
                        "This table already has an open session"
                );
            }

            return mapSession(session);
        }

        reservationGuard.validateWalkInSession(table.getId());

        TableSession session = new TableSession();

        session.setTable(table);
        session.setDevice(device);
        session.setCustomer(null);

        session.setSessionNumber(
                generateSessionNumber()
        );

        session.setGuestCount(guestCount);
        session.setStatus(TableSessionStatus.ACTIVE);

        session = sessionRepository.saveAndFlush(session);

        return mapSession(session);
    }

    // ==========================================
    // GET CURRENT SESSION
    // ==========================================

    @Override
    public Optional<TableSessionResponse> getCurrentSession(
            DevicePrincipal principal
    ) {

        validateDevice(principal);

        return sessionRepository
                .findByDevice_IdAndStatusIn(
                        principal.deviceId(),
                        OPEN_STATUSES
                )
                .filter(session ->
                        session.getTable().getId()
                                .equals(principal.tableId())
                )
                .map(this::mapSession);
    }

    // ==========================================
    // CANCEL SESSION AND CLEAR CART
    // ==========================================

    @Override
    @Transactional
    public TableSessionResponse cancelSession(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        lockTable(principal.tableId());

        lockDevice(principal);

        TableSession session = sessionRepository
                .findByIdForUpdate(sessionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Session not found"
                        )
                );

        if (!session.getTable().getId()
                .equals(principal.tableId())
                || !session.getDevice().getId()
                .equals(principal.deviceId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        if (session.getStatus()
                == TableSessionStatus.CANCELLED) {

            return mapSession(session);
        }

        if (session.getStatus()
                != TableSessionStatus.ACTIVE) {

            throw new BusinessRuleException(
                    "Only active sessions can be cancelled"
            );
        }

        // Prevent cancellation after orders have been placed.

        if (orderRepository
                .existsByTableSession_IdAndStatusNot(
                        session.getId(),
                        OrderStatus.CANCELLED
                )) {

            throw new BusinessRuleException(
                    "This session has existing orders "
                            + "and cannot be cancelled"
            );
        }

        // Prevent cancellation when an unpaid bill exists.

        if (billRepository
                .existsByTableSession_IdAndStatus(
                        session.getId(),
                        BillStatus.UNPAID
                )) {

            throw new BusinessRuleException(
                    "This session has an unpaid bill"
            );
        }

        cartRepository
                .findBySessionIdForUpdate(session.getId())
                .ifPresent(cartOperations::clearCartContents);

        Instant now = Instant.now();

        session.setStatus(TableSessionStatus.CANCELLED);
        session.setEndedAt(now);

        sessionRepository.saveAndFlush(session);

        // Cancel linked reservation in the same transaction.

        reservationLifecycleService.cancelLinkedReservation(
                session,
                now
        );

        return mapSession(session);
    }

    // ==========================================
    // ADMIN: ALL SESSIONS
    // ==========================================

    @Override
    public List<TableSessionResponse> getAllSessions() {

        return sessionRepository
                .findAllByOrderByStartedAtDesc()
                .stream()
                .map(this::mapSession)
                .toList();
    }

    // ==========================================
    // ADMIN: OPEN SESSIONS
    // ==========================================

    @Override
    public List<TableSessionResponse> getOpenSessions() {

        return sessionRepository
                .findAllByOrderByStartedAtDesc()
                .stream()
                .filter(TableSession::isOpen)
                .map(this::mapSession)
                .toList();
    }

    // ==========================================
    // ADMIN: SESSION DETAILS
    // ==========================================

    @Override
    public TableSessionResponse getSessionById(
            UUID sessionId
    ) {

        return sessionRepository.findById(sessionId)
                .map(this::mapSession)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Session not found"
                        )
                );
    }

    // ==========================================
    // TABLE LOCK
    // ==========================================

    private CafeTable lockTable(UUID tableId) {

        return tableRepository.findByIdForUpdate(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );
    }

    // ==========================================
    // DEVICE VALIDATION
    // ==========================================

    private TableDevice lockDevice(
            DevicePrincipal principal
    ) {

        TableDevice device = deviceRepository
                .findByIdForUpdate(principal.deviceId())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device not registered"
                        )
                );

        validateDeviceAssignment(device, principal);

        return device;
    }

    private void validateDevice(
            DevicePrincipal principal
    ) {

        TableDevice device = deviceRepository
                .findByIdAndStatus(
                        principal.deviceId(),
                        TableDeviceStatus.ACTIVE
                )
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device not registered"
                        )
                );

        validateDeviceAssignment(device, principal);
    }

    private void validateDeviceAssignment(
            TableDevice device,
            DevicePrincipal principal
    ) {

        if (device.getStatus()
                != TableDeviceStatus.ACTIVE
                || !device.getTable().getId()
                .equals(principal.tableId())) {

            throw new BadCredentialsException(
                    "Invalid device assignment"
            );
        }
    }

    // ==========================================
    // TABLE AVAILABILITY
    // ==========================================

    private void validateTableAvailability(
            CafeTable table
    ) {

        if (!table.isActive()) {

            throw new BusinessRuleException(
                    "This table is currently inactive"
            );
        }

        if (table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            throw new BusinessRuleException(
                    "This table is under maintenance"
            );
        }
    }

    // ==========================================
    // SESSION NUMBER
    // ==========================================

    private String generateSessionNumber() {

        String date = LocalDate.now(CAFE_ZONE)
                .format(
                        DateTimeFormatter.BASIC_ISO_DATE
                );

        return "BB-" + date + "-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);
    }

    // ==========================================
    // RESPONSE MAPPER
    // ==========================================

    private TableSessionResponse mapSession(
            TableSession session
    ) {

        CafeTable table = session.getTable();

        TableDevice device = session.getDevice();

        return new TableSessionResponse(
                session.getId(),
                session.getSessionNumber(),
                table.getId(),
                table.getTableNumber(),
                table.getName(),
                device.getId(),
                device.getDeviceName(),
                table.getSeatingCapacity(),
                session.getGuestCount(),
                session.getStatus(),
                session.isOpen(),
                session.getStartedAt(),
                session.getEndedAt(),
                session.getUpdatedAt()
        );
    }
}