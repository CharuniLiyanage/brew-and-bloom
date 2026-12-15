package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.DevicePairingRequest;
import com.brewandbloom.backend.dto.response.DevicePairingCodeResponse;
import com.brewandbloom.backend.dto.response.TableDeviceResponse;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.DevicePairingCode;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.DevicePairingCodeRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;
import com.brewandbloom.backend.repository.UserRepository;
import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.TableDeviceService;
import com.brewandbloom.backend.service.TableReservationGuardService;
import com.brewandbloom.backend.util.DeviceCredentialUtil;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TableDeviceServiceImpl
        implements TableDeviceService {

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final DevicePairingCodeRepository pairingRepository;

    private final TableSessionRepository sessionRepository;

    private final UserRepository userRepository;

    private final TableReservationGuardService reservationGuard;

    private static final long PAIRING_EXPIRATION_SECONDS = 300;

    private static final long ONLINE_THRESHOLD_SECONDS = 90;

    private static final EnumSet<TableSessionStatus> OPEN_STATUSES =
            EnumSet.of(
                    TableSessionStatus.ACTIVE,
                    TableSessionStatus.BILL_REQUESTED
            );

    // ==========================================
    // GENERATE PAIRING CODE
    // ==========================================

    @Override
    @Transactional
    public DevicePairingCodeResponse generatePairingCode(
            UUID tableId,
            String adminEmail
    ) {

        CafeTable table = lockTable(tableId);

        validatePairableTable(table);

        User admin = userRepository
                .findByEmailIgnoreCase(adminEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Administrator not found"
                        )
                );

        Instant now = Instant.now();

        revokeUnusedCodes(tableId, now);

        String secret =
                DeviceCredentialUtil.generateSecret(16);

        DevicePairingCode pairingCode =
                new DevicePairingCode();

        pairingCode.setTable(table);

        pairingCode.setCreatedBy(admin);

        pairingCode.setCodeHash(
                DeviceCredentialUtil.hash(secret)
        );

        pairingCode.setExpiresAt(
                now.plusSeconds(
                        PAIRING_EXPIRATION_SECONDS
                )
        );

        pairingCode = pairingRepository.saveAndFlush(
                pairingCode
        );

        String fullCode =
                DeviceCredentialUtil.createToken(
                        pairingCode.getId(),
                        secret
                );

        return new DevicePairingCodeResponse(
                table.getId(),
                table.getTableNumber(),
                table.getName(),
                fullCode,
                pairingCode.getExpiresAt()
        );
    }

    // ==========================================
    // PAIR DEVICE
    // ==========================================

    @Override
    @Transactional(
            noRollbackFor = BadCredentialsException.class
    )
    public TableDeviceResponse pairDevice(
            DevicePairingRequest request
    ) {

        DeviceCredentialUtil.ParsedToken parsed;

        try {
            parsed = DeviceCredentialUtil.parseToken(
                    request.pairingCode()
            );
        } catch (IllegalArgumentException exception) {
            throw invalidPairingCode();
        }

        DevicePairingCode initialCode =
                pairingRepository.findById(parsed.id())
                        .orElseThrow(this::invalidPairingCode);

        UUID tableId = initialCode.getTable().getId();

        CafeTable table = lockTable(tableId);

        DevicePairingCode pairingCode =
                pairingRepository.findByIdForUpdate(
                                parsed.id()
                        )
                        .orElseThrow(this::invalidPairingCode);

        /*
         * Refresh after locking because this entity may
         * already exist in the persistence context.
         */
        entityManager.refresh(
                pairingCode,
                jakarta.persistence.LockModeType.PESSIMISTIC_WRITE
        );

        Instant now = Instant.now();

        if (!pairingCode.isUsable(now)) {
            throw invalidPairingCode();
        }

        if (!DeviceCredentialUtil.matches(
                parsed.secret(),
                pairingCode.getCodeHash()
        )) {

            pairingCode.setFailedAttempts(
                    pairingCode.getFailedAttempts() + 1
            );

            if (pairingCode.getFailedAttempts() >= 5) {
                pairingCode.setRevokedAt(now);
            }

            pairingRepository.saveAndFlush(pairingCode);

            throw invalidPairingCode();
        }

        validatePairableTable(table);

        String deviceName = request.deviceName().trim();

        if (deviceName.isEmpty()
                || deviceName.length() > 100) {

            throw new BusinessRuleException(
                    "Invalid device name"
            );
        }

        String deviceSecret =
                DeviceCredentialUtil.generateSecret(32);

        TableDevice device = new TableDevice();

        device.setTable(table);

        device.setDeviceName(deviceName);

        device.setCredentialHash(
                DeviceCredentialUtil.hash(deviceSecret)
        );

        device.setStatus(TableDeviceStatus.ACTIVE);

        device = deviceRepository.saveAndFlush(device);

        pairingCode.setUsedAt(now);

        pairingRepository.saveAndFlush(pairingCode);

        revokeUnusedCodes(tableId, now);

        String credential =
                DeviceCredentialUtil.createToken(
                        device.getId(),
                        deviceSecret
                );

        return mapDevice(device, credential);
    }

    // ==========================================
    // DEVICE HISTORY
    // ==========================================

    @Override
    public List<TableDeviceResponse> getTableDevices(
            UUID tableId
    ) {

        if (!tableRepository.existsById(tableId)) {

            throw new ResourceNotFoundException(
                    "Table not found"
            );
        }

        return deviceRepository
                .findByTable_IdOrderByRegisteredAtDesc(
                        tableId
                )
                .stream()
                .map(device -> mapDevice(device, null))
                .toList();
    }

    // ==========================================
    // REVOKE DEVICE
    // ==========================================

    @Override
    @Transactional
    public TableDeviceResponse revokeDevice(
            UUID deviceId
    ) {

        TableDevice initialDevice =
                deviceRepository.findById(deviceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Device not found"
                                )
                        );

        CafeTable table = lockTable(
                initialDevice.getTable().getId()
        );

        TableDevice device =
                deviceRepository.findByIdForUpdate(deviceId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Device not found"
                                )
                        );

        entityManager.refresh(
                device,
                jakarta.persistence.LockModeType.PESSIMISTIC_WRITE
        );

        if (device.getStatus() == TableDeviceStatus.REVOKED) {
            return mapDevice(device, null);
        }

        validateNoOpenSession(table.getId());

        reservationGuard.validateDeviceRevocation(
                table.getId()
        );

        Instant now = Instant.now();

        device.setStatus(TableDeviceStatus.REVOKED);

        device.setRevokedAt(now);

        deviceRepository.saveAndFlush(device);

        revokeUnusedCodes(table.getId(), now);

        return mapDevice(device, null);
    }

    // ==========================================
    // DEVICE AUTHENTICATION
    // ==========================================

    @Override
    public Optional<DevicePrincipal> authenticateDevice(
            String credential
    ) {

        DeviceCredentialUtil.ParsedToken parsed;

        try {

            parsed = DeviceCredentialUtil.parseToken(
                    credential
            );

        } catch (IllegalArgumentException exception) {

            return Optional.empty();
        }

        return deviceRepository.findByIdAndStatus(
                        parsed.id(),
                        TableDeviceStatus.ACTIVE
                )
                .filter(device ->
                        DeviceCredentialUtil.matches(
                                parsed.secret(),
                                device.getCredentialHash()
                        )
                )
                .map(device ->
                        new DevicePrincipal(
                                device.getId(),
                                device.getTable().getId()
                        )
                );
    }

    // ==========================================
    // CURRENT DEVICE
    // ==========================================

    @Override
    public TableDeviceResponse getCurrentDevice(
            DevicePrincipal principal
    ) {

        TableDevice device = deviceRepository
                .findByIdAndStatus(
                        principal.deviceId(),
                        TableDeviceStatus.ACTIVE
                )
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device is not registered"
                        )
                );

        if (!device.getTable().getId().equals(
                principal.tableId()
        )) {
            throw new BadCredentialsException(
                    "Invalid device assignment"
            );
        }

        return mapDevice(device, null);
    }

    // ==========================================
    // HEARTBEAT
    // ==========================================

    @Override
    @Transactional
    public TableDeviceResponse heartbeat(
            DevicePrincipal principal
    ) {

        lockTable(principal.tableId());

        TableDevice device = deviceRepository
                .findByIdForUpdate(principal.deviceId())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device is not registered"
                        )
                );

        if (device.getStatus() != TableDeviceStatus.ACTIVE
                || !device.getTable().getId().equals(
                principal.tableId()
        )) {

            throw new BadCredentialsException(
                    "Invalid device"
            );
        }

        device.setLastSeenAt(Instant.now());

        deviceRepository.saveAndFlush(device);

        return mapDevice(device, null);
    }

    // ==========================================
    // ENTITY MANAGER
    // ==========================================

    @jakarta.persistence.PersistenceContext
    private jakarta.persistence.EntityManager entityManager;

    // ==========================================
    // VALIDATION
    // ==========================================

    private CafeTable lockTable(UUID tableId) {

        return tableRepository.findByIdForUpdate(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );
    }

    private void validatePairableTable(CafeTable table) {

        if (!table.isActive()) {

            throw new BusinessRuleException(
                    "Inactive tables cannot register devices"
            );
        }

        if (table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            throw new BusinessRuleException(
                    "Table is under maintenance"
            );
        }

        validateNoOpenSession(table.getId());

        if (deviceRepository.existsByTable_IdAndStatus(
                table.getId(),
                TableDeviceStatus.ACTIVE
        )) {

            throw new BusinessRuleException(
                    "Revoke the existing device before "
                            + "registering a new device"
            );
        }
    }

    private void validateNoOpenSession(UUID tableId) {

        if (sessionRepository.existsByTable_IdAndStatusIn(
                tableId,
                OPEN_STATUSES
        )) {

            throw new BusinessRuleException(
                    "This table has an open customer session"
            );
        }
    }

    private void revokeUnusedCodes(
            UUID tableId,
            Instant now
    ) {

        List<DevicePairingCode> codes =
                pairingRepository
                        .findUnconsumedCodesForUpdate(tableId);

        for (DevicePairingCode code : codes) {

            code.setRevokedAt(now);
        }

        pairingRepository.saveAll(codes);
    }

    private BadCredentialsException invalidPairingCode() {

        return new BadCredentialsException(
                "Invalid or expired pairing code"
        );
    }

    // ==========================================
    // RESPONSE MAPPER
    // ==========================================

    private TableDeviceResponse mapDevice(
            TableDevice device,
            String credential
    ) {

        CafeTable table = device.getTable();

        Instant now = Instant.now();

        boolean online =
                device.getStatus() == TableDeviceStatus.ACTIVE
                        && device.getLastSeenAt() != null
                        && !device.getLastSeenAt().isAfter(now)
                        && device.getLastSeenAt().isAfter(
                        now.minusSeconds(
                                ONLINE_THRESHOLD_SECONDS
                        )
                );

        return new TableDeviceResponse(
                device.getId(),
                table.getId(),
                table.getTableNumber(),
                table.getName(),
                table.getSeatingCapacity(),
                device.getDeviceName(),
                device.getStatus(),
                online,
                table.isActive(),
                table.getOperationalStatus(),
                device.getRegisteredAt(),
                device.getLastSeenAt(),
                device.getRevokedAt(),
                credential
        );
    }
}