package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.CafeTableRequest;
import com.brewandbloom.backend.dto.response.CafeTableResponse;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.TableSession;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableDisplayStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.DuplicateResourceException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;
import com.brewandbloom.backend.service.CafeTableService;
import com.brewandbloom.backend.service.TableReservationGuardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CafeTableServiceImpl implements CafeTableService {

    private final CafeTableRepository cafeTableRepository;

    private final TableDeviceRepository tableDeviceRepository;

    private final TableSessionRepository tableSessionRepository;

    private final TableReservationGuardService reservationGuard;

    private static final Set<TableSessionStatus> OPEN_STATUSES =
            EnumSet.of(
                    TableSessionStatus.ACTIVE,
                    TableSessionStatus.BILL_REQUESTED
            );

    private static final long DEVICE_ONLINE_SECONDS = 90;

    // ==========================================
    // CREATE TABLE
    // ==========================================

    @Override
    @Transactional
    public CafeTableResponse createTable(
            CafeTableRequest request
    ) {

        validateRequest(request);

        String tableNumber =
                normalizeTableNumber(request.getTableNumber());

        if (cafeTableRepository
                .existsByTableNumberIgnoreCase(tableNumber)) {

            throw new DuplicateResourceException(
                    "Table number already exists: " + tableNumber
            );
        }

        CafeTable table = new CafeTable();

        table.setTableNumber(tableNumber);
        table.setName(request.getName().trim());
        table.setSeatingCapacity(request.getSeatingCapacity());
        table.setLocation(request.getLocation());

        table.setOperationalStatus(
                TableOperationalStatus.OPERATIONAL
        );

        table.setActive(true);

        CafeTable savedTable =
                cafeTableRepository.saveAndFlush(table);

        return mapToResponse(savedTable);
    }

    // ==========================================
    // UPDATE TABLE
    // ==========================================

    @Override
    @Transactional
    public CafeTableResponse updateTable(
            UUID tableId,
            CafeTableRequest request
    ) {

        validateRequest(request);

        CafeTable table = getTableForUpdate(tableId);

        String tableNumber =
                normalizeTableNumber(request.getTableNumber());

        if (cafeTableRepository
                .existsByTableNumberIgnoreCaseAndIdNot(
                        tableNumber,
                        tableId
                )) {

            throw new DuplicateResourceException(
                    "Table number already exists: " + tableNumber
            );
        }

        boolean tableNumberChanged =
                !table.getTableNumber().equals(tableNumber);

        boolean capacityChanged =
                !table.getSeatingCapacity().equals(
                        request.getSeatingCapacity()
                );

        boolean locationChanged =
                table.getLocation() != request.getLocation();

        if (hasOpenSession(tableId)
                && (tableNumberChanged
                || capacityChanged
                || locationChanged)) {

            throw new BusinessRuleException(
                    "Table number, seating capacity and location "
                            + "cannot be changed during an active session"
            );
        }

        if (capacityChanged) {

            reservationGuard.validateCapacityChange(
                    tableId,
                    request.getSeatingCapacity()
            );
        }

        table.setTableNumber(tableNumber);
        table.setName(request.getName().trim());
        table.setSeatingCapacity(request.getSeatingCapacity());
        table.setLocation(request.getLocation());

        CafeTable updatedTable =
                cafeTableRepository.saveAndFlush(table);

        return mapToResponse(updatedTable);
    }

    // ==========================================
    // GET ALL TABLES
    // ==========================================

    @Override
    public List<CafeTableResponse> getAllTables() {

        return cafeTableRepository
                .findAllByOrderByTableNumberAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET ACTIVE TABLES
    // ==========================================

    @Override
    public List<CafeTableResponse> getActiveTables() {

        return cafeTableRepository
                .findByActiveTrueOrderByTableNumberAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET INACTIVE TABLES
    // ==========================================

    @Override
    public List<CafeTableResponse> getInactiveTables() {

        return cafeTableRepository
                .findByActiveFalseOrderByTableNumberAsc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ==========================================
    // GET TABLE BY ID
    // ==========================================

    @Override
    public CafeTableResponse getTableById(
            UUID tableId
    ) {

        CafeTable table = cafeTableRepository
                .findById(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found: " + tableId
                        )
                );

        return mapToResponse(table);
    }

    // ==========================================
    // ACTIVATE TABLE
    // ==========================================

    @Override
    @Transactional
    public CafeTableResponse activateTable(
            UUID tableId
    ) {

        CafeTable table = getTableForUpdate(tableId);

        if (table.isActive()) {

            return mapToResponse(table);
        }

        table.setActive(true);

        CafeTable updatedTable =
                cafeTableRepository.saveAndFlush(table);

        return mapToResponse(updatedTable);
    }

    // ==========================================
    // DEACTIVATE TABLE
    // ==========================================

    @Override
    @Transactional
    public CafeTableResponse deactivateTable(
            UUID tableId
    ) {

        CafeTable table = getTableForUpdate(tableId);

        if (hasOpenSession(tableId)) {

            throw new BusinessRuleException(
                    "Cannot deactivate a table with an open session"
            );
        }

        if (!table.isActive()) {

            return mapToResponse(table);
        }

        reservationGuard.validateTableDeactivation(tableId);

        table.setActive(false);

        CafeTable updatedTable =
                cafeTableRepository.saveAndFlush(table);

        return mapToResponse(updatedTable);
    }

    // ==========================================
    // MAINTENANCE MODE
    // ==========================================

    @Override
    @Transactional
    public CafeTableResponse setMaintenance(
            UUID tableId,
            boolean maintenance
    ) {

        CafeTable table = getTableForUpdate(tableId);

        if (!table.isActive()) {

            throw new BusinessRuleException(
                    "Maintenance mode can only be changed "
                            + "for active tables"
            );
        }

        if (maintenance && hasOpenSession(tableId)) {

            throw new BusinessRuleException(
                    "Cannot enable maintenance mode "
                            + "while the table has an open session"
            );
        }

        TableOperationalStatus newStatus = maintenance
                ? TableOperationalStatus.MAINTENANCE
                : TableOperationalStatus.OPERATIONAL;

        if (table.getOperationalStatus() == newStatus) {

            return mapToResponse(table);
        }

        if (maintenance) {

            reservationGuard.validateTableMaintenance(tableId);
        }

        table.setOperationalStatus(newStatus);

        CafeTable updatedTable =
                cafeTableRepository.saveAndFlush(table);

        return mapToResponse(updatedTable);
    }

    // ==========================================
    // TABLE LOCK
    // ==========================================

    private CafeTable getTableForUpdate(
            UUID tableId
    ) {

        return cafeTableRepository
                .findByIdForUpdate(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found: " + tableId
                        )
                );
    }

    // ==========================================
    // OPEN SESSION VALIDATION
    // ==========================================

    private boolean hasOpenSession(
            UUID tableId
    ) {

        return tableSessionRepository
                .existsByTable_IdAndStatusIn(
                        tableId,
                        OPEN_STATUSES
                );
    }

    // ==========================================
    // REQUEST VALIDATION
    // ==========================================

    private void validateRequest(
            CafeTableRequest request
    ) {

        if (request == null) {

            throw new BusinessRuleException(
                    "Table details are required"
            );
        }

        String number =
                normalizeTableNumber(request.getTableNumber());

        if (number.isBlank()
                || number.length() > 20
                || !number.matches(
                "^[A-Z0-9]+(?:-[A-Z0-9]+)*$"
        )) {

            throw new BusinessRuleException(
                    "Invalid table number"
            );
        }

        if (request.getName() == null
                || request.getName().isBlank()
                || request.getName().trim().length() > 100) {

            throw new BusinessRuleException(
                    "A valid table name is required"
            );
        }

        if (request.getSeatingCapacity() == null
                || request.getSeatingCapacity() < 1
                || request.getSeatingCapacity() > 20) {

            throw new BusinessRuleException(
                    "Seating capacity must be between 1 and 20"
            );
        }

        if (request.getLocation() == null) {

            throw new BusinessRuleException(
                    "Table location is required"
            );
        }
    }

    // ==========================================
    // NORMALIZE TABLE NUMBER
    // ==========================================

    private String normalizeTableNumber(
            String tableNumber
    ) {

        if (tableNumber == null) {

            return "";
        }

        return tableNumber
                .trim()
                .toUpperCase(Locale.ROOT);
    }

    // ==========================================
    // DISPLAY STATUS
    // ==========================================

    private TableDisplayStatus resolveDisplayStatus(
            CafeTable table,
            boolean occupied
    ) {

        if (!table.isActive()) {

            return TableDisplayStatus.INACTIVE;
        }

        if (table.getOperationalStatus()
                == TableOperationalStatus.MAINTENANCE) {

            return TableDisplayStatus.MAINTENANCE;
        }

        if (occupied) {

            return TableDisplayStatus.OCCUPIED;
        }

        if (reservationGuard.hasWalkInConflict(table.getId())) {

            return TableDisplayStatus.RESERVED;
        }

        return TableDisplayStatus.AVAILABLE;
    }

    // ==========================================
    // DEVICE CONNECTION STATUS
    // ==========================================

    private boolean isDeviceOnline(
            TableDevice device
    ) {

        if (device == null
                || device.getStatus()
                != TableDeviceStatus.ACTIVE
                || device.getLastSeenAt() == null) {

            return false;
        }

        Instant now = Instant.now();

        return !device.getLastSeenAt().isAfter(now)
                && device.getLastSeenAt().isAfter(
                now.minusSeconds(DEVICE_ONLINE_SECONDS)
        );
    }

    // ==========================================
    // RESPONSE MAPPING
    // ==========================================

    private CafeTableResponse mapToResponse(
            CafeTable table
    ) {

        TableDevice device = tableDeviceRepository
                .findByTable_IdAndStatus(
                        table.getId(),
                        TableDeviceStatus.ACTIVE
                )
                .orElse(null);

        TableSession session = tableSessionRepository
                .findByTable_IdAndStatusIn(
                        table.getId(),
                        OPEN_STATUSES
                )
                .orElse(null);

        boolean occupied = session != null;

        return CafeTableResponse.builder()

                .id(table.getId())
                .tableNumber(table.getTableNumber())
                .name(table.getName())
                .seatingCapacity(table.getSeatingCapacity())
                .location(table.getLocation())

                .operationalStatus(
                        table.getOperationalStatus()
                )

                .displayStatus(
                        resolveDisplayStatus(table, occupied)
                )

                .active(table.isActive())

                .deviceAssigned(device != null)

                .deviceId(
                        device != null
                                ? device.getId()
                                : null
                )

                .deviceName(
                        device != null
                                ? device.getDeviceName()
                                : null
                )

                .deviceOnline(
                        isDeviceOnline(device)
                )

                .deviceLastSeenAt(
                        device != null
                                ? device.getLastSeenAt()
                                : null
                )

                .occupied(occupied)

                .currentSessionId(
                        session != null
                                ? session.getId()
                                : null
                )

                .currentSessionNumber(
                        session != null
                                ? session.getSessionNumber()
                                : null
                )

                .currentSessionStatus(
                        session != null
                                ? session.getStatus()
                                : null
                )

                .currentGuestCount(
                        session != null
                                ? session.getGuestCount()
                                : null
                )

                .createdAt(table.getCreatedAt())
                .updatedAt(table.getUpdatedAt())

                .build();
    }
}