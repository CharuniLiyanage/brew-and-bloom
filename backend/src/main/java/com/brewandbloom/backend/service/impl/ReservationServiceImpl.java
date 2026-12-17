package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.*;
import com.brewandbloom.backend.dto.response.*;

import com.brewandbloom.backend.entity.*;
import com.brewandbloom.backend.enums.*;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.*;

import com.brewandbloom.backend.service.ReservationService;
import com.brewandbloom.backend.service.ReservationAvailabilityService;

import com.brewandbloom.backend.util.ReservationTokenUtil;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.validation.Validator;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class ReservationServiceImpl
        implements ReservationService {

    private final ReservationRepository reservationRepository;

    private final ReservationSettingsRepository settingsRepository;

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final UserRepository userRepository;

    private final ReservationAvailabilityService availabilityService;

    private final EntityManager entityManager;

    private final Validator validator;

    private static final ZoneId CAFE_ZONE =
            ZoneId.of("Asia/Colombo");

    private static final String ADMIN = "hasRole('ADMIN')";

    private static final String STAFF =
            "hasAnyRole('ADMIN','CASHIER','WAITER')";

    private static final EnumSet<Role> STAFF_ROLES =
            EnumSet.of(
                    Role.ADMIN,
                    Role.CASHIER,
                    Role.WAITER
            );

    private static final EnumSet<TableSessionStatus>
            OPEN_SESSIONS = EnumSet.of(
            TableSessionStatus.ACTIVE,
            TableSessionStatus.BILL_REQUESTED
    );

    // ==========================================
    // CUSTOMER: CREATE RESERVATION
    // ==========================================

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public ReservationCreationResponse createReservation(
            CreateReservationRequest request
    ) {

        User customer = getAuthenticatedCustomer();

        validateRequest(request);

        if (!customer.getEmail().equalsIgnoreCase(
                request.customerEmail().strip()
        )) {

            throw new BusinessRuleException(
                    "Please use your registered account email"
            );
        }

        ReservationSettings settings =
                settingsRepository.findByIdForUpdate(1L)
                        .orElseThrow(() ->
                                new BusinessRuleException(
                                        "Reservation settings are unavailable"
                                )
                        );

        availabilityService.validateBooking(
                request.reservationDate(),
                request.startTime(),
                request.guestCount(),
                settings
        );

        Instant startAt = request.reservationDate()
                .atTime(request.startTime())
                .atZone(CAFE_ZONE)
                .toInstant();

        Instant endAt = startAt.plus(
                Duration.ofMinutes(
                        settings.getReservationDurationMinutes()
                )
        );

        CafeTable table =
                availabilityService.allocateTable(
                        request.guestCount(),
                        startAt,
                        endAt
                );

        // Revalidate after waiting for database locks.

        availabilityService.validateBooking(
                request.reservationDate(),
                request.startTime(),
                request.guestCount(),
                settings
        );

        String accessToken =
                ReservationTokenUtil.generateAccessToken();

        Instant now = Instant.now();

        Reservation reservation = new Reservation();

        reservation.setReservationReference(
                ReservationTokenUtil.generateReference()
        );

        reservation.setAccessTokenHash(
                ReservationTokenUtil.hashAccessToken(
                        accessToken
                )
        );

        reservation.setCustomer(customer);

        reservation.setCustomerName(
                request.customerName().strip()
        );

        reservation.setCustomerEmail(
                customer.getEmail()
                        .strip()
                        .toLowerCase(Locale.ROOT)
        );

        reservation.setCustomerPhone(
                request.customerPhone().strip()
        );

        reservation.setGuestCount(
                request.guestCount()
        );

        reservation.setTable(table);

        reservation.setStartAt(startAt);

        reservation.setEndAt(endAt);

        reservation.setSpecialRequests(
                normalize(request.specialRequests())
        );

        Instant expiry = now.plus(
                Duration.ofMinutes(
                        settings.getPendingExpiryMinutes()
                )
        );

        reservation.setExpiresAt(
                expiry.isBefore(startAt)
                        ? expiry
                        : startAt
        );

        if (settings.isAutoConfirm()) {

            reservation.setStatus(
                    ReservationStatus.CONFIRMED
            );

            reservation.setConfirmedAt(now);

        } else {

            reservation.setStatus(
                    ReservationStatus.PENDING
            );
        }

        Reservation saved =
                reservationRepository.saveAndFlush(
                        reservation
                );

        return new ReservationCreationResponse(

                mapCustomerResponse(saved),

                settings.isAutoConfirm()
                        ? "Your reservation is confirmed"
                        : "Your reservation is awaiting approval"
        );
    }

    // ==========================================
    // CUSTOMER: GET MY RESERVATIONS
    // ==========================================

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(readOnly = true)
    public List<CustomerReservationResponse> getMyReservations() {

        User customer = getAuthenticatedCustomer();

        return reservationRepository
                .findByCustomer_IdOrderByStartAtDesc(
                        customer.getId()
                )
                .stream()
                .map(this::mapCustomerResponse)
                .toList();
    }

    // ==========================================
    // CUSTOMER: GET RESERVATION DETAILS
    // ==========================================

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(readOnly = true)
    public CustomerReservationResponse getMyReservationById(
            UUID reservationId
    ) {

        User customer = getAuthenticatedCustomer();

        Reservation reservation =
                findReservation(reservationId);

        validateOwnership(reservation, customer);

        return mapCustomerResponse(reservation);
    }

    // ==========================================
    // CUSTOMER: CANCEL OWN RESERVATION
    // ==========================================

    @Override
    @PreAuthorize("hasRole('CUSTOMER')")
    public CustomerReservationResponse cancelMyReservation(
            UUID reservationId,
            CustomerReservationCancelRequest request
    ) {

        User customer = getAuthenticatedCustomer();

        validateOptionalRequest(request);

        Reservation existing =
                findReservation(reservationId);

        validateOwnership(existing, customer);

        Reservation reservation =
                lockReservation(reservationId);

        // Revalidate ownership after acquiring locks.

        validateOwnership(reservation, customer);

        if (reservation.getStatus()
                == ReservationStatus.CANCELLED) {

            return mapCustomerResponse(reservation);
        }

        if (!isCancellable(reservation)) {

            throw new BusinessRuleException(
                    "This reservation can no longer be cancelled"
            );
        }

        applyCancellation(
                reservation,
                request == null
                        ? null
                        : request.reason()
        );

        return mapCustomerResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

// ==========================================
    // ADMIN: GET RESERVATIONS
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    @Transactional(readOnly = true)
    public List<ReservationResponse> getReservations(
            LocalDate date,
            ReservationStatus status
    ) {

        getAuthenticatedStaff();

        List<Reservation> reservations;

        if (date != null) {

            reservations = findByDate(date);

        } else if (status != null) {

            reservations = reservationRepository
                    .findByStatusOrderByStartAtAsc(status);

        } else {

            reservations = reservationRepository
                    .findAllByOrderByStartAtAsc();
        }

        return reservations.stream()

                .filter(reservation ->
                        status == null
                                || reservation.getStatus() == status
                )

                .map(this::mapResponse)

                .toList();
    }

    // ==========================================
    // ADMIN: GET RESERVATION DETAILS
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    @Transactional(readOnly = true)
    public ReservationResponse getReservationById(
            UUID reservationId
    ) {

        getAuthenticatedStaff();

        return mapResponse(
                findReservation(reservationId)
        );
    }

    // ==========================================
    // ADMIN: CONFIRM RESERVATION
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    public ReservationResponse confirmReservation(
            UUID reservationId,
            ReservationDecisionRequest request
    ) {

        User admin = getAuthenticatedStaff();

        validateOptionalRequest(request);

        Reservation reservation =
                lockReservation(reservationId);

        if (reservation.getStatus()
                == ReservationStatus.CONFIRMED) {

            return mapResponse(reservation);
        }

        requirePending(reservation);

        Instant now = Instant.now();

        if (!reservation.getExpiresAt().isAfter(now)
                || !reservation.getStartAt().isAfter(now)) {

            throw new BusinessRuleException(
                    "This reservation has expired"
            );
        }

        CafeTable table = reservation.getTable();

        if (!table.isActive()

                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL

                || table.getSeatingCapacity()
                < reservation.getGuestCount()

                || !deviceRepository.existsByTable_IdAndStatus(
                table.getId(),
                TableDeviceStatus.ACTIVE
        )) {

            throw new BusinessRuleException(
                    "The assigned table is unavailable. "
                            + "Please reassign the reservation."
            );
        }

        reservation.setStatus(
                ReservationStatus.CONFIRMED
        );

        reservation.setConfirmedBy(admin);

        reservation.setConfirmedAt(now);

        applyStaffNotes(reservation, request);

        return mapResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

    // ==========================================
    // ADMIN: REJECT RESERVATION
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    public ReservationResponse rejectReservation(
            UUID reservationId,
            ReservationDecisionRequest request
    ) {

        getAuthenticatedStaff();

        validateOptionalRequest(request);

        Reservation reservation =
                lockReservation(reservationId);

        if (reservation.getStatus()
                == ReservationStatus.REJECTED) {

            return mapResponse(reservation);
        }

        requirePending(reservation);

        if (!reservation.getExpiresAt()
                .isAfter(Instant.now())) {

            throw new BusinessRuleException(
                    "This reservation has expired"
            );
        }

        reservation.setStatus(
                ReservationStatus.REJECTED
        );

        if (request != null) {

            reservation.setCancellationReason(
                    normalize(request.reason())
            );
        }

        applyStaffNotes(reservation, request);

        return mapResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

    // ==========================================
    // ADMIN: CANCEL RESERVATION
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    public ReservationResponse cancelReservation(
            UUID reservationId,
            ReservationDecisionRequest request
    ) {

        getAuthenticatedStaff();

        validateOptionalRequest(request);

        Reservation reservation =
                lockReservation(reservationId);

        if (reservation.getStatus()
                == ReservationStatus.CANCELLED) {

            return mapResponse(reservation);
        }

        if (!isCancellable(reservation)) {

            throw new BusinessRuleException(
                    "This reservation cannot be cancelled"
            );
        }

        applyCancellation(
                reservation,
                request == null
                        ? null
                        : request.reason()
        );

        applyStaffNotes(reservation, request);

        return mapResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

    // ==========================================
    // ADMIN: REASSIGN TABLE
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    public ReservationResponse reassignReservation(
            UUID reservationId,
            ReassignReservationRequest request
    ) {

        getAuthenticatedStaff();

        validateRequest(request);

        Reservation existing =
                findReservation(reservationId);

        UUID originalTableId =
                existing.getTable().getId();

        UUID newTableId = request.tableId();

        // Lock both tables in consistent UUID order.

        List<UUID> tableIds =
                new ArrayList<>(
                        new HashSet<>(
                                List.of(
                                        originalTableId,
                                        newTableId
                                )
                        )
                );

        tableIds.sort(Comparator.naturalOrder());

        for (UUID tableId : tableIds) {

            lockTable(tableId);
        }

        Reservation reservation =
                lockReservationRow(reservationId);

        if (!reservation.getTable().getId()
                .equals(originalTableId)) {

            throw new BusinessRuleException(
                    "The assigned table has changed. "
                            + "Please refresh and try again."
            );
        }

        if (!isCancellable(reservation)) {

            throw new BusinessRuleException(
                    "This reservation cannot be reassigned"
            );
        }

        CafeTable newTable =
                availabilityService.validateAssignedTable(

                        newTableId,

                        reservation.getGuestCount(),

                        reservation.getStartAt(),

                        reservation.getEndAt(),

                        reservation.getId()
                );

        reservation.setTable(newTable);

        if (request.staffNotes() != null) {

            reservation.setStaffNotes(
                    normalize(request.staffNotes())
            );
        }

        return mapResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

    // ==========================================
    // ADMIN: RESERVATION SUMMARY
    // ==========================================

    @Override
    @PreAuthorize(ADMIN)
    @Transactional(readOnly = true)
    public ReservationSummaryResponse getSummary(
            LocalDate date
    ) {

        getAuthenticatedStaff();

        LocalDate selectedDate = date;

        List<Reservation> reservations =
                selectedDate == null
                        ? reservationRepository
                            .findAllByOrderByStartAtAsc()
                        : findByDate(selectedDate);

        long expectedGuests = reservations.stream()

                .filter(reservation ->
                        reservation.getStatus()
                                == ReservationStatus.CONFIRMED
                                || reservation.getStatus()
                                == ReservationStatus.CHECKED_IN
                )

                .mapToLong(Reservation::getGuestCount)

                .sum();

        return new ReservationSummaryResponse(

                selectedDate,

                reservations.size(),

                countStatus(
                        reservations,
                        ReservationStatus.PENDING
                ),

                countStatus(
                        reservations,
                        ReservationStatus.CONFIRMED
                ),

                countStatus(
                        reservations,
                        ReservationStatus.CHECKED_IN
                ),

                countStatus(
                        reservations,
                        ReservationStatus.COMPLETED
                ),

                countStatus(
                        reservations,
                        ReservationStatus.CANCELLED
                ),

                countStatus(
                        reservations,
                        ReservationStatus.REJECTED
                ),

                countStatus(
                        reservations,
                        ReservationStatus.NO_SHOW
                ),

                countStatus(
                        reservations,
                        ReservationStatus.EXPIRED
                ),

                expectedGuests
        );
    }

    // ==========================================
    // STAFF: TODAY'S RESERVATIONS
    // ==========================================

    @Override
    @PreAuthorize(STAFF)
    @Transactional(readOnly = true)
    public List<ReservationResponse> getTodayReservations() {

        getAuthenticatedStaff();

        return findByDate(
                LocalDate.now(CAFE_ZONE)
        )

                .stream()

                .map(this::mapResponse)

                .toList();
    }

    // ==========================================
    // STAFF: UPCOMING RESERVATIONS
    // ==========================================

    @Override
    @PreAuthorize(STAFF)
    @Transactional(readOnly = true)
    public List<ReservationResponse> getUpcomingReservations() {

        getAuthenticatedStaff();

        Instant now = Instant.now();

        return reservationRepository

                .findByStatusOrderByStartAtAsc(
                        ReservationStatus.CONFIRMED
                )

                .stream()

                .filter(reservation ->
                        reservation.getEndAt().isAfter(now)
                )

                .map(this::mapResponse)

                .toList();
    }

    // ==========================================
    // STAFF: CHECK IN
    // ==========================================

    @Override
    @PreAuthorize(STAFF)
    public ReservationResponse checkInReservation(
            UUID reservationId
    ) {

        User staff = getAuthenticatedStaff();

        Reservation existing =
                findReservation(reservationId);

        UUID tableId = existing.getTable().getId();

        CafeTable table = lockTable(tableId);

        TableDevice assignedDevice = deviceRepository
                .findByTable_IdAndStatus(
                        tableId,
                        TableDeviceStatus.ACTIVE
                )
                .orElseThrow(() ->
                        new BusinessRuleException(
                                "No active device assigned to this table"
                        )
                );

        TableDevice device = deviceRepository
                .findByIdForUpdate(assignedDevice.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table device not found"
                        )
                );

        entityManager.refresh(
                device,
                LockModeType.PESSIMISTIC_WRITE
        );

        Optional<TableSession> openSession =
                sessionRepository.findOpenSessionForUpdate(
                        tableId,
                        OPEN_SESSIONS
                );

        Reservation reservation =
                lockReservationRow(reservationId);

        if (!reservation.getTable().getId()
                .equals(tableId)) {

            throw new BusinessRuleException(
                    "The reservation table has changed. "
                            + "Please try again."
            );
        }

        if (reservation.getStatus()
                == ReservationStatus.CHECKED_IN) {

            return mapResponse(reservation);
        }

        if (reservation.getStatus()
                != ReservationStatus.CONFIRMED) {

            throw new BusinessRuleException(
                    "Only confirmed reservations can be checked in"
            );
        }

        Instant now = Instant.now();

        ReservationSettings settings =
                getSettings();

        Instant latestArrival =
                reservation.getStartAt().plus(
                        Duration.ofMinutes(
                                settings.getLateArrivalMinutes()
                        )
                );

        if (now.isBefore(reservation.getStartAt())) {

            throw new BusinessRuleException(
                    "The reservation has not started yet"
            );
        }

        if (now.isAfter(latestArrival)
                || !now.isBefore(reservation.getEndAt())) {

            throw new BusinessRuleException(
                    "The check-in period has ended"
            );
        }

        if (!table.isActive()

                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL

                || table.getSeatingCapacity()
                < reservation.getGuestCount()) {

            throw new BusinessRuleException(
                    "The reserved table is unavailable"
            );
        }

        if (device.getStatus() != TableDeviceStatus.ACTIVE

                || !device.getTable().getId().equals(tableId)) {

            throw new BusinessRuleException(
                    "Invalid table device assignment"
            );
        }

        if (openSession.isPresent()) {

            throw new BusinessRuleException(
                    "The reserved table is currently occupied"
            );
        }

        TableSession session = new TableSession();

        session.setTable(table);

        session.setDevice(device);

        session.setCustomer(
                reservation.getCustomer()
        );

        session.setGuestCount(
                reservation.getGuestCount()
        );

        session.setSessionNumber(
                generateSessionNumber()
        );

        session.setStatus(
                TableSessionStatus.ACTIVE
        );

        TableSession savedSession =
                sessionRepository.saveAndFlush(session);

        reservation.setTableSession(savedSession);

        reservation.setStatus(
                ReservationStatus.CHECKED_IN
        );

        reservation.setCheckedInBy(staff);

        reservation.setCheckedInAt(now);

        return mapResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

    // ==========================================
    // STAFF: MARK NO SHOW
    // ==========================================

    @Override
    @PreAuthorize(STAFF)
    public ReservationResponse markNoShow(
            UUID reservationId
    ) {

        getAuthenticatedStaff();

        Reservation reservation =
                lockReservation(reservationId);

        if (reservation.getStatus()
                == ReservationStatus.NO_SHOW) {

            return mapResponse(reservation);
        }

        if (reservation.getStatus()
                != ReservationStatus.CONFIRMED) {

            throw new BusinessRuleException(
                    "Only confirmed reservations "
                            + "can be marked as no-show"
            );
        }

        Instant latestArrival =
                reservation.getStartAt().plus(
                        Duration.ofMinutes(
                                getSettings()
                                        .getLateArrivalMinutes()
                        )
                );

        if (!Instant.now().isAfter(latestArrival)) {

            throw new BusinessRuleException(
                    "The late arrival period has not ended"
            );
        }

        reservation.setStatus(
                ReservationStatus.NO_SHOW
        );

        return mapResponse(
                reservationRepository.saveAndFlush(
                        reservation
                )
        );
    }

    // ==========================================
    // AUTOMATIC: EXPIRE PENDING RESERVATIONS
    // ==========================================

    @Override
    public void processExpiredReservations() {

        Instant now = Instant.now();

        List<Reservation> candidates =
                reservationRepository
                        .findByStatusAndExpiresAtLessThanEqual(
                                ReservationStatus.PENDING,
                                now
                        );

        lockLifecycleTables(candidates);

        for (Reservation candidate : candidates) {

            Reservation reservation =
                    lockReservationRow(candidate.getId());

            if (reservation.getStatus()
                    == ReservationStatus.PENDING

                    && !reservation.getExpiresAt()
                    .isAfter(now)) {

                reservation.setStatus(
                        ReservationStatus.EXPIRED
                );
            }
        }

        reservationRepository.flush();
    }

    // ==========================================
    // AUTOMATIC: NO SHOW RESERVATIONS
    // ==========================================

    @Override
    public void processNoShowReservations() {

        Instant now = Instant.now();

        int lateMinutes =
                getSettings().getLateArrivalMinutes();

        Instant cutoff = now.minus(
                Duration.ofMinutes(lateMinutes)
        );

        List<Reservation> candidates =
                reservationRepository
                        .findByStatusAndStartAtLessThanEqual(
                                ReservationStatus.CONFIRMED,
                                cutoff
                        );

        lockLifecycleTables(candidates);

        for (Reservation candidate : candidates) {

            Reservation reservation =
                    lockReservationRow(candidate.getId());

            if (reservation.getStatus()
                    == ReservationStatus.CONFIRMED

                    && now.isAfter(
                    reservation.getStartAt().plus(
                            Duration.ofMinutes(lateMinutes)
                    )
            )) {

                reservation.setStatus(
                        ReservationStatus.NO_SHOW
                );
            }
        }

        reservationRepository.flush();
    }

    // ==========================================
    // LOCKING HELPERS
    // ==========================================

    private CafeTable lockTable(UUID tableId) {

        CafeTable table = tableRepository
                .findByIdForUpdate(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        entityManager.refresh(
                table,
                LockModeType.PESSIMISTIC_WRITE
        );

        return table;
    }

    private Reservation lockReservationRow(UUID id) {

        Reservation reservation =
                reservationRepository
                        .findByIdForUpdate(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Reservation not found"
                                )
                        );

        entityManager.refresh(
                reservation,
                LockModeType.PESSIMISTIC_WRITE
        );

        return reservation;
    }

    private Reservation lockReservation(UUID id) {

        Reservation existing = findReservation(id);

        UUID tableId = existing.getTable().getId();

        lockTable(tableId);

        Reservation reservation =
                lockReservationRow(id);

        if (!reservation.getTable().getId()
                .equals(tableId)) {

            throw new BusinessRuleException(
                    "Reservation table changed. Please try again."
            );
        }

        return reservation;
    }

    private void lockLifecycleTables(
            List<Reservation> reservations
    ) {

        reservations.stream()

                .map(reservation ->
                        reservation.getTable().getId()
                )

                .distinct()

                .sorted()

                .forEach(this::lockTable);
    }

    // ==========================================
    // FIND RESERVATION
    // ==========================================

    private Reservation findReservation(UUID id) {

        return reservationRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Reservation not found"
                        )
                );
    }

    private void validateOwnership(
            Reservation reservation,
            User customer
    ) {

        if (reservation.getCustomer() == null

                || !reservation.getCustomer()
                .getId()
                .equals(customer.getId())) {

            throw new ResourceNotFoundException(
                    "Reservation not found"
            );
        }
    }

// ==========================================
    // AUTHENTICATION
    // ==========================================

    private User getAuthenticatedStaff() {

        Authentication authentication =
                SecurityContextHolder.getContext()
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
                    "Reservation permission denied"
            );
        }

        return staff;
    }

    private User getAuthenticatedCustomer() {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        if (authentication == null

                || !authentication.isAuthenticated()

                || authentication instanceof
                org.springframework.security.authentication
                        .AnonymousAuthenticationToken) {

            throw new AccessDeniedException(
                    "Customer authentication required"
            );
        }

        User customer = userRepository
                .findByEmailIgnoreCase(
                        authentication.getName()
                )
                .orElseThrow(() ->
                        new AccessDeniedException(
                                "Customer account not found"
                        )
                );

        if (!customer.isActive()

                || customer.getRole() != Role.CUSTOMER) {

            throw new AccessDeniedException(
                    "Customer reservation permission denied"
            );
        }

        return customer;
    }

// ==========================================
    // VALIDATION HELPERS
    // ==========================================

    private void validateRequest(Object request) {

        if (request == null) {

            throw new BusinessRuleException(
                    "Request body is required"
            );
        }

        var violations = validator.validate(request);

        if (!violations.isEmpty()) {

            throw new jakarta.validation
                    .ConstraintViolationException(
                    violations
            );
        }
    }

    private void validateOptionalRequest(Object request) {

        if (request != null) {

            validateRequest(request);
        }
    }

    private void requirePending(
            Reservation reservation
    ) {

        if (reservation.getStatus()
                != ReservationStatus.PENDING) {

            throw new BusinessRuleException(
                    "Only pending reservations "
                            + "can perform this operation"
            );
        }
    }

    private boolean isCancellable(
            Reservation reservation
    ) {

        Instant now = Instant.now();

        if (!reservation.getStartAt().isAfter(now)) {

            return false;
        }

        if (reservation.getStatus()
                == ReservationStatus.PENDING) {

            return reservation.getExpiresAt().isAfter(now);
        }

        return reservation.getStatus()
                == ReservationStatus.CONFIRMED;
    }

    private void applyCancellation(
            Reservation reservation,
            String reason
    ) {

        reservation.setStatus(
                ReservationStatus.CANCELLED
        );

        reservation.setCancelledAt(
                Instant.now()
        );

        reservation.setCancellationReason(
                normalize(reason)
        );
    }

    private void applyStaffNotes(
            Reservation reservation,
            ReservationDecisionRequest request
    ) {

        if (request != null
                && request.staffNotes() != null) {

            reservation.setStaffNotes(
                    normalize(request.staffNotes())
            );
        }
    }

    private String normalize(String value) {

        if (value == null || value.isBlank()) {

            return null;
        }

        return value.strip();
    }

    // ==========================================
    // SETTINGS AND DATE HELPERS
    // ==========================================

    private ReservationSettings getSettings() {

        return settingsRepository.findById(1L)
                .orElseThrow(() ->
                        new BusinessRuleException(
                                "Reservation settings are unavailable"
                        )
                );
    }

    private List<Reservation> findByDate(
            LocalDate date
    ) {

        Instant from = date
                .atStartOfDay(CAFE_ZONE)
                .toInstant();

        Instant to = date.plusDays(1)
                .atStartOfDay(CAFE_ZONE)
                .toInstant();

        return reservationRepository
                .findReservationsBetween(from, to);
    }

    private long countStatus(
            List<Reservation> reservations,
            ReservationStatus status
    ) {

        return reservations.stream()

                .filter(reservation ->
                        reservation.getStatus() == status
                )

                .count();
    }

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
    // CUSTOMER RESPONSE MAPPER
    // ==========================================

    private CustomerReservationResponse mapCustomerResponse(
            Reservation reservation
    ) {

        return new CustomerReservationResponse(

                reservation.getId(),

                reservation.getReservationReference(),

                reservation.getCustomerName(),

                reservation.getCustomerEmail(),

                reservation.getCustomerPhone(),

                reservation.getGuestCount(),

                reservation.getTable().getTableNumber(),

                reservation.getStartAt(),

                reservation.getEndAt(),

                reservation.getStatus(),

                reservation.getSpecialRequests(),

                reservation.getExpiresAt(),

                reservation.getConfirmedAt(),

                reservation.getCheckedInAt(),

                reservation.getCompletedAt(),

                reservation.getCancelledAt(),

                reservation.getCreatedAt(),

                isCancellable(reservation)
        );
    }

// ==========================================
    // ADMIN / STAFF RESPONSE MAPPER
    // ==========================================

    private ReservationResponse mapResponse(
            Reservation reservation
    ) {

        User customer = reservation.getCustomer();

        User confirmedBy = reservation.getConfirmedBy();

        User checkedInBy = reservation.getCheckedInBy();

        CafeTable table = reservation.getTable();

        TableSession session =
                reservation.getTableSession();

        return new ReservationResponse(

                reservation.getId(),

                reservation.getReservationReference(),

                customer == null
                        ? null
                        : customer.getId(),

                reservation.getCustomerName(),

                reservation.getCustomerEmail(),

                reservation.getCustomerPhone(),

                reservation.getGuestCount(),

                table.getId(),

                table.getTableNumber(),

                table.getSeatingCapacity(),

                reservation.getStartAt(),

                reservation.getEndAt(),

                reservation.getStatus(),

                reservation.getSpecialRequests(),

                reservation.getStaffNotes(),

                reservation.getExpiresAt(),

                confirmedBy == null
                        ? null
                        : confirmedBy.getId(),

                getFullName(confirmedBy),

                reservation.getConfirmedAt(),

                checkedInBy == null
                        ? null
                        : checkedInBy.getId(),

                getFullName(checkedInBy),

                reservation.getCheckedInAt(),

                session == null
                        ? null
                        : session.getId(),

                reservation.getCompletedAt(),

                reservation.getCancelledAt(),

                reservation.getCancellationReason(),

                reservation.getCreatedAt(),

                reservation.getUpdatedAt()
        );
    }

    private String getFullName(User user) {

        if (user == null) {

            return null;
        }

        return (
                Objects.toString(
                        user.getFirstName(),
                        ""
                )

                        + " "

                        + Objects.toString(
                        user.getLastName(),
                        ""
                )

        ).strip();
    }
}