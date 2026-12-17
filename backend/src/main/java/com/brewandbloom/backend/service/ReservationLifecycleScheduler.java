package com.brewandbloom.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ReservationLifecycleScheduler {

    private final ReservationService reservationService;

    @Scheduled(
            fixedDelay = 60000,
            initialDelay = 30000
    )
    public void expirePendingReservations() {

        try {

            reservationService
                    .processExpiredReservations();

        } catch (RuntimeException exception) {

            log.error(
                    "Failed to process expired reservations",
                    exception
            );
        }
    }

    @Scheduled(
            fixedDelay = 60000,
            initialDelay = 45000
    )
    public void processNoShows() {

        try {

            reservationService
                    .processNoShowReservations();

        } catch (RuntimeException exception) {

            log.error(
                    "Failed to process no-show reservations",
                    exception
            );
        }
    }
}