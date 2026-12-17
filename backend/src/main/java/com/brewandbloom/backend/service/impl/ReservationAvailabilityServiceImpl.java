package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.response.ReservationAvailabilityResponse;
import com.brewandbloom.backend.dto.response.ReservationTimeSlotResponse;

import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.ReservationSettings;

import com.brewandbloom.backend.enums.ReservationStatus;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.ReservationRepository;
import com.brewandbloom.backend.repository.ReservationRepository.BlockingReservationWindow;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;

import com.brewandbloom.backend.service.ReservationAvailabilityService;
import com.brewandbloom.backend.service.ReservationSettingsService;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ReservationAvailabilityServiceImpl
        implements ReservationAvailabilityService {

    private final CafeTableRepository tableRepository;

    private final ReservationRepository reservationRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final ReservationSettingsService settingsService;

    private final EntityManager entityManager;

    private static final ZoneId CAFE_ZONE =
            ZoneId.of("Asia/Colombo");

    private static final EnumSet<ReservationStatus>
            BLOCKING_STATUSES = EnumSet.of(

            ReservationStatus.PENDING,

            ReservationStatus.CONFIRMED,

            ReservationStatus.CHECKED_IN
    );

    private static final EnumSet<TableSessionStatus>
            OPEN_SESSIONS = EnumSet.of(

            TableSessionStatus.ACTIVE,

            TableSessionStatus.BILL_REQUESTED
    );

    // ==========================================
    // PUBLIC: GET AVAILABLE TIME SLOTS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public ReservationAvailabilityResponse getAvailability(
            LocalDate reservationDate,
            Integer guestCount
    ) {

        ReservationSettings settings =
                settingsService.getCurrentSettings();

        validateDateAndGuests(
                reservationDate,
                guestCount,
                settings
        );

        if (!settings.isReservationEnabled()) {

            return new ReservationAvailabilityResponse(

                    reservationDate,

                    guestCount,

                    false,

                    settings.getReservationDurationMinutes(),

                    settings.getTimeZone(),

                    List.of(),

                    "Online reservations are currently unavailable"
            );
        }

        Instant now = Instant.now();

        Instant earliestBooking = now.plus(
                Duration.ofMinutes(
                        settings.getMinimumAdvanceMinutes()
                )
        );

        Instant estimatedOccupiedUntil = now.plus(
                Duration.ofMinutes(
                        settings.getReservationDurationMinutes()
                )
        );

        List<ReservationTimeSlotResponse> slots =
                new ArrayList<>();

        LocalDateTime opening = reservationDate.atTime(
                settings.getOpeningTime()
        );

        LocalDateTime closing = reservationDate.atTime(
                settings.getClosingTime()
        );

        Instant openingAt = opening.atZone(CAFE_ZONE).toInstant();
        Instant closingAt = closing.atZone(CAFE_ZONE).toInstant();

        // Read each required dataset once for this request.
        // Booking creation and reassignment still use the original locked checks.
        List<UUID> candidateTableIds =
                tableRepository.findReservationAvailabilityCandidateIds(
                        TableOperationalStatus.OPERATIONAL,
                        guestCount,
                        TableDeviceStatus.ACTIVE
                );

        Map<UUID, List<BlockingReservationWindow>> reservationsByTable =
                Map.of();

        Set<UUID> openSessionTableIds = Set.of();

        // Avoid empty IN clauses and needless occupancy queries.
        if (!candidateTableIds.isEmpty()) {
            reservationsByTable = reservationRepository
                    .findBlockingReservationWindows(
                            candidateTableIds,
                            BLOCKING_STATUSES,
                            openingAt,
                            closingAt
                    )
                    .stream()
                    .collect(Collectors.groupingBy(
                            BlockingReservationWindow::getTableId
                    ));

            if (openingAt.isBefore(estimatedOccupiedUntil)
                    && earliestBooking.isBefore(estimatedOccupiedUntil)) {
                openSessionTableIds = new HashSet<>(
                        tableRepository.findCandidateTableIdsWithOpenSessions(
                                candidateTableIds,
                                OPEN_SESSIONS
                        )
                );
            }
        }

        LocalDateTime currentSlot = opening;

        while (true) {

            LocalDateTime slotEnd = currentSlot.plusMinutes(
                    settings.getReservationDurationMinutes()
            );

            if (slotEnd.isAfter(closing)) {
                break;
            }

            Instant startAt = currentSlot
                    .atZone(CAFE_ZONE)
                    .toInstant();

            Instant endAt = slotEnd
                    .atZone(CAFE_ZONE)
                    .toInstant();

            boolean available = false;

            if (startAt.isAfter(now)
                    && !startAt.isBefore(earliestBooking)) {

                available = hasAvailableTableForSlot(
                        candidateTableIds,
                        reservationsByTable,
                        openSessionTableIds,
                        startAt,
                        endAt,
                        estimatedOccupiedUntil
                );
            }

            slots.add(
                    new ReservationTimeSlotResponse(

                            currentSlot.toLocalTime(),

                            slotEnd.toLocalTime(),

                            available
                    )
            );

            currentSlot = currentSlot.plusMinutes(
                    settings.getSlotIntervalMinutes()
            );
        }

        boolean hasAvailableSlot = slots.stream()
                .anyMatch(
                        ReservationTimeSlotResponse::available
                );

        return new ReservationAvailabilityResponse(

                reservationDate,

                guestCount,

                true,

                settings.getReservationDurationMinutes(),

                settings.getTimeZone(),

                slots,

                hasAvailableSlot
                        ? "Available reservation times found"
                        : "No tables available for the selected date"
        );
    }

    // Check the request-scoped data only; no database call per slot.
    private boolean hasAvailableTableForSlot(
            List<UUID> candidateTableIds,
            Map<UUID, List<BlockingReservationWindow>> reservationsByTable,
            Set<UUID> openSessionTableIds,
            Instant startAt,
            Instant endAt,
            Instant estimatedOccupiedUntil
    ) {
        boolean checkCurrentOccupancy =
                startAt.isBefore(estimatedOccupiedUntil);

        for (UUID tableId : candidateTableIds) {
            if (checkCurrentOccupancy
                    && openSessionTableIds.contains(tableId)) {
                continue;
            }

            boolean hasOverlap = reservationsByTable
                    .getOrDefault(tableId, List.of())
                    .stream()
                    .anyMatch(reservation ->
                            reservation.getStartAt().isBefore(endAt)
                            && reservation.getEndAt().isAfter(startAt)
                    );

            if (!hasOverlap) {
                return true;
            }
        }

        return false;
    }

    // ==========================================
    // VALIDATE BOOKING REQUEST
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public void validateBooking(
            LocalDate reservationDate,
            LocalTime startTime,
            Integer guestCount,
            ReservationSettings settings
    ) {

        if (!settings.isReservationEnabled()) {

            throw new BusinessRuleException(
                    "Online reservations are currently unavailable"
            );
        }

        validateDateAndGuests(
                reservationDate,
                guestCount,
                settings
        );

        if (startTime == null) {

            throw new BusinessRuleException(
                    "Reservation start time is required"
            );
        }

        if (startTime.getSecond() != 0
                || startTime.getNano() != 0) {

            throw new BusinessRuleException(
                    "Reservation time must use whole minutes"
            );
        }

        LocalDateTime opening = reservationDate.atTime(
                settings.getOpeningTime()
        );

        LocalDateTime closing = reservationDate.atTime(
                settings.getClosingTime()
        );

        LocalDateTime requestedStart =
                reservationDate.atTime(startTime);

        LocalDateTime requestedEnd =
                requestedStart.plusMinutes(
                        settings.getReservationDurationMinutes()
                );

        if (requestedStart.isBefore(opening)
                || requestedEnd.isAfter(closing)) {

            throw new BusinessRuleException(
                    "Reservation must be within cafe opening hours"
            );
        }

        long minutesFromOpening = Duration.between(
                opening,
                requestedStart
        ).toMinutes();

        if (minutesFromOpening
                % settings.getSlotIntervalMinutes() != 0) {

            throw new BusinessRuleException(
                    "Please select a valid reservation time slot"
            );
        }

        Instant now = Instant.now();

        Instant requestedStartAt = requestedStart
                .atZone(CAFE_ZONE)
                .toInstant();

        if (!requestedStartAt.isAfter(now)) {

            throw new BusinessRuleException(
                    "Reservation time must be in the future"
            );
        }

        Instant earliestBooking = now.plus(
                Duration.ofMinutes(
                        settings.getMinimumAdvanceMinutes()
                )
        );

        if (requestedStartAt.isBefore(earliestBooking)) {

            throw new BusinessRuleException(

                    "Reservations must be made at least "

                            + settings.getMinimumAdvanceMinutes()

                            + " minutes in advance"
            );
        }
    }

    // ==========================================
    // AUTOMATIC BEST-FIT TABLE ALLOCATION
    // ==========================================

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public CafeTable allocateTable(
            Integer guestCount,
            Instant startAt,
            Instant endAt
    ) {

        validateAllocationArguments(
                guestCount,
                startAt,
                endAt
        );

        ReservationSettings settings =
                settingsService.getCurrentSettings();

        Instant estimatedOccupiedUntil = Instant.now().plus(
                Duration.ofMinutes(
                        settings.getReservationDurationMinutes()
                )
        );

        List<CafeTable> candidates =
                getCandidateTables(guestCount);

        // Acquire table locks in a stable UUID order.
        // This reduces deadlock risk when concurrent
        // requests consider multiple tables.

        List<CafeTable> lockedTables =
                new ArrayList<>();

        candidates.stream()

                .map(CafeTable::getId)

                .sorted()

                .forEach(tableId -> {

                    CafeTable lockedTable =
                            tableRepository
                                    .findByIdForUpdate(tableId)
                                    .orElse(null);

                    if (lockedTable != null) {

                        entityManager.refresh(
                                lockedTable,
                                LockModeType.PESSIMISTIC_WRITE
                        );

                        lockedTables.add(lockedTable);
                    }
                });

        lockedTables.sort(bestFitComparator());

        for (CafeTable table : lockedTables) {

            if (isTableAvailable(

                    table,

                    guestCount,

                    startAt,

                    endAt,

                    null,

                    estimatedOccupiedUntil
            )) {

                return table;
            }
        }

        throw new BusinessRuleException(
                "No suitable table is available for "
                        + "the selected reservation time"
        );
    }

    // ==========================================
    // VALIDATE MANUALLY ASSIGNED TABLE
    // ==========================================

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public CafeTable validateAssignedTable(
            UUID tableId,
            Integer guestCount,
            Instant startAt,
            Instant endAt,
            UUID excludedReservationId
    ) {

        if (tableId == null) {

            throw new BusinessRuleException(
                    "Table ID is required"
            );
        }

        validateAllocationArguments(
                guestCount,
                startAt,
                endAt
        );

        ReservationSettings settings =
                settingsService.getCurrentSettings();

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

        Instant estimatedOccupiedUntil = Instant.now().plus(
                Duration.ofMinutes(
                        settings.getReservationDurationMinutes()
                )
        );

        if (!isTableAvailable(

                table,

                guestCount,

                startAt,

                endAt,

                excludedReservationId,

                estimatedOccupiedUntil
        )) {

            throw new BusinessRuleException(
                    "The selected table is unavailable "
                            + "or unsuitable for this reservation"
            );
        }

        return table;
    }

    // ==========================================
    // GET CANDIDATE TABLES
    // ==========================================

    private List<CafeTable> getCandidateTables(
            Integer guestCount
    ) {

        return tableRepository

                .findByActiveTrueAndOperationalStatus(
                        TableOperationalStatus.OPERATIONAL
                )

                .stream()

                .filter(table ->
                        table.getSeatingCapacity() != null
                                && table.getSeatingCapacity()
                                >= guestCount
                )

                .sorted(bestFitComparator())

                .toList();
    }

    // ==========================================
    // BEST-FIT SORTING
    // ==========================================

    private Comparator<CafeTable> bestFitComparator() {

        return Comparator

                .comparing(CafeTable::getSeatingCapacity)

                .thenComparing(
                        CafeTable::getTableNumber
                )

                .thenComparing(CafeTable::getId);
    }

    // ==========================================
    // CHECK INDIVIDUAL TABLE AVAILABILITY
    // ==========================================

    private boolean isTableAvailable(
            CafeTable table,
            Integer guestCount,
            Instant startAt,
            Instant endAt,
            UUID excludedReservationId,
            Instant estimatedOccupiedUntil
    ) {

        // 1. Validate table status.

        if (!table.isActive()

                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            return false;
        }

        // 2. Validate seating capacity.

        if (table.getSeatingCapacity() == null

                || table.getSeatingCapacity() < guestCount) {

            return false;
        }

        // 3. Validate registered active device.

        boolean hasActiveDevice =
                deviceRepository.existsByTable_IdAndStatus(

                        table.getId(),

                        TableDeviceStatus.ACTIVE
                );

        if (!hasActiveDevice) {

            return false;
        }

        // 4. Check overlapping reservations.

        long overlappingReservations;

        if (excludedReservationId == null) {

            overlappingReservations =
                    reservationRepository
                            .countOverlappingReservations(

                                    table.getId(),

                                    BLOCKING_STATUSES,

                                    startAt,

                                    endAt
                            );

        } else {

            overlappingReservations =
                    reservationRepository
                            .countOverlappingReservationsExcluding(

                                    table.getId(),

                                    excludedReservationId,

                                    BLOCKING_STATUSES,

                                    startAt,

                                    endAt
                            );
        }

        if (overlappingReservations > 0) {

            return false;
        }

        // 5. Check near-term active table occupancy.

        if (startAt.isBefore(estimatedOccupiedUntil)) {

            boolean hasOpenSession =
                    sessionRepository
                            .existsByTable_IdAndStatusIn(

                                    table.getId(),

                                    OPEN_SESSIONS
                            );

            if (hasOpenSession) {

                return false;
            }
        }

        return true;
    }

    // ==========================================
    // VALIDATE DATE AND GUEST COUNT
    // ==========================================

    private void validateDateAndGuests(
            LocalDate reservationDate,
            Integer guestCount,
            ReservationSettings settings
    ) {

        if (reservationDate == null) {

            throw new BusinessRuleException(
                    "Reservation date is required"
            );
        }

        if (guestCount == null

                || guestCount < 1

                || guestCount > settings.getMaximumGuests()) {

            throw new BusinessRuleException(

                    "Guest count must be between 1 and "

                            + settings.getMaximumGuests()
            );
        }

        LocalDate today = LocalDate.now(CAFE_ZONE);

        if (reservationDate.isBefore(today)) {

            throw new BusinessRuleException(
                    "Reservations cannot be made for past dates"
            );
        }

        LocalDate lastBookingDate = today.plusDays(
                settings.getAdvanceBookingDays()
        );

        if (reservationDate.isAfter(lastBookingDate)) {

            throw new BusinessRuleException(

                    "Reservations can only be made "

                            + settings.getAdvanceBookingDays()

                            + " days in advance"
            );
        }
    }

    // ==========================================
    // VALIDATE ALLOCATION ARGUMENTS
    // ==========================================

    private void validateAllocationArguments(
            Integer guestCount,
            Instant startAt,
            Instant endAt
    ) {

        if (guestCount == null

                || guestCount < 1

                || guestCount > 20) {

            throw new BusinessRuleException(
                    "Invalid guest count"
            );
        }

        if (startAt == null

                || endAt == null

                || !endAt.isAfter(startAt)) {

            throw new BusinessRuleException(
                    "Invalid reservation time range"
            );
        }
    }
}
