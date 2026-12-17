package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.ReservationSettingsRequest;
import com.brewandbloom.backend.dto.response.ReservationSettingsResponse;
import com.brewandbloom.backend.entity.ReservationSettings;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.ReservationSettingsRepository;
import com.brewandbloom.backend.service.ReservationSettingsService;

import jakarta.validation.Validator;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;

@Service
@RequiredArgsConstructor
@Transactional
public class ReservationSettingsServiceImpl
        implements ReservationSettingsService {

    private final ReservationSettingsRepository settingsRepository;

    private final Validator validator;

    private static final Long SETTINGS_ID = 1L;

    private static final String CAFE_TIME_ZONE =
            "Asia/Colombo";

    // ==========================================
    // GET RESERVATION SETTINGS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public ReservationSettingsResponse getSettings() {

        return mapResponse(getCurrentSettings());
    }

    // ==========================================
    // GET CURRENT SETTINGS ENTITY
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public ReservationSettings getCurrentSettings() {

        return settingsRepository.findById(SETTINGS_ID)
                .orElseThrow(() ->
                        new BusinessRuleException(
                                "Reservation settings are not configured"
                        )
                );
    }

    // ==========================================
    // ADMIN: UPDATE SETTINGS
    // ==========================================

    @Override
    @PreAuthorize("hasRole('ADMIN')")
    public ReservationSettingsResponse updateSettings(
            ReservationSettingsRequest request
    ) {

        validateSettings(request);

        ReservationSettings settings =
                settingsRepository
                        .findByIdForUpdate(SETTINGS_ID)
                        .orElseThrow(() ->
                                new BusinessRuleException(
                                        "Reservation settings are not configured"
                                )
                        );

        settings.setReservationEnabled(
                request.reservationEnabled()
        );

        settings.setOpeningTime(
                request.openingTime()
        );

        settings.setClosingTime(
                request.closingTime()
        );

        settings.setReservationDurationMinutes(
                request.reservationDurationMinutes()
        );

        settings.setSlotIntervalMinutes(
                request.slotIntervalMinutes()
        );

        settings.setAdvanceBookingDays(
                request.advanceBookingDays()
        );

        settings.setMinimumAdvanceMinutes(
                request.minimumAdvanceMinutes()
        );

        settings.setLateArrivalMinutes(
                request.lateArrivalMinutes()
        );

        settings.setPendingExpiryMinutes(
                request.pendingExpiryMinutes()
        );

        settings.setMaximumGuests(
                request.maximumGuests()
        );

        settings.setAutoConfirm(
                request.autoConfirm()
        );

        settings.setTimeZone(CAFE_TIME_ZONE);

        return mapResponse(
                settingsRepository.saveAndFlush(settings)
        );
    }

    // ==========================================
    // VALIDATE SETTINGS
    // ==========================================

    private void validateSettings(
            ReservationSettingsRequest request
    ) {

        if (request == null) {

            throw new BusinessRuleException(
                    "Reservation settings are required"
            );
        }

        var violations = validator.validate(request);

        if (!violations.isEmpty()) {

            throw new jakarta.validation
                    .ConstraintViolationException(violations);
        }

        if (!request.closingTime()
                .isAfter(request.openingTime())) {

            throw new BusinessRuleException(
                    "Closing time must be after opening time"
            );
        }

        if (request.openingTime().getSecond() != 0
                || request.openingTime().getNano() != 0
                || request.closingTime().getSecond() != 0
                || request.closingTime().getNano() != 0) {

            throw new BusinessRuleException(
                    "Opening and closing times must use whole minutes"
            );
        }

        long openingMinutes = Duration.between(
                request.openingTime(),
                request.closingTime()
        ).toMinutes();

        if (request.reservationDurationMinutes()
                > openingMinutes) {

            throw new BusinessRuleException(
                    "Reservation duration exceeds opening hours"
            );
        }

        if (request.slotIntervalMinutes()
                > openingMinutes) {

            throw new BusinessRuleException(
                    "Slot interval exceeds opening hours"
            );
        }

        if (request.lateArrivalMinutes()
                >= request.reservationDurationMinutes()) {

            throw new BusinessRuleException(
                    "Late arrival allowance must be shorter "
                            + "than reservation duration"
            );
        }
    }

    // ==========================================
    // RESPONSE MAPPER
    // ==========================================

    private ReservationSettingsResponse mapResponse(
            ReservationSettings settings
    ) {

        return new ReservationSettingsResponse(

                settings.isReservationEnabled(),

                settings.getOpeningTime(),

                settings.getClosingTime(),

                settings.getReservationDurationMinutes(),

                settings.getSlotIntervalMinutes(),

                settings.getAdvanceBookingDays(),

                settings.getMinimumAdvanceMinutes(),

                settings.getLateArrivalMinutes(),

                settings.getPendingExpiryMinutes(),

                settings.getMaximumGuests(),

                settings.isAutoConfirm(),

                settings.getTimeZone(),

                settings.getUpdatedAt()
        );
    }
}