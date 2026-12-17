package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.PriceCalculationRequest;
import com.brewandbloom.backend.dto.response.PriceCalculationResponse;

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

import com.brewandbloom.backend.security.DevicePrincipal;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class KioskPriceService {

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final PriceCalculationService priceCalculationService;

    @Transactional
    public PriceCalculationResponse calculatePrice(
            DevicePrincipal principal,
            UUID sessionId,
            PriceCalculationRequest request
    ) {

        if (principal == null) {
            throw new BadCredentialsException(
                    "Device authentication required"
            );
        }

        // Lock order: Table -> Device -> Session

        CafeTable table = tableRepository
                .findByIdForUpdate(principal.tableId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        TableDevice device = deviceRepository
                .findByIdForUpdate(principal.deviceId())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device not registered"
                        )
                );

        if (device.getStatus() != TableDeviceStatus.ACTIVE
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

        TableSession session = sessionRepository
                .findOpenSessionForUpdate(
                        table.getId(),
                        EnumSet.of(
                                TableSessionStatus.ACTIVE,
                                TableSessionStatus.BILL_REQUESTED
                        )
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No open table session found"
                        )
                );

        if (!session.getId().equals(sessionId)
                || !session.getDevice().getId()
                .equals(device.getId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        if (session.getStatus()
                != TableSessionStatus.ACTIVE) {

            throw new BusinessRuleException(
                    "This session no longer accepts orders"
            );
        }

        return priceCalculationService.calculatePrice(
                request
        );
    }
}