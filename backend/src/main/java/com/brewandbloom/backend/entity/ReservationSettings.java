package com.brewandbloom.backend.entity;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalTime;

@Entity
@Table(name = "reservation_settings")
@Getter
@Setter
@NoArgsConstructor
public class ReservationSettings {

    @Id
    private Long id = 1L;

    @Column(
            name = "reservation_enabled",
            nullable = false
    )
    private boolean reservationEnabled = true;

    @Column(
            name = "opening_time",
            nullable = false
    )
    private LocalTime openingTime =
            LocalTime.of(8, 0);

    @Column(
            name = "closing_time",
            nullable = false
    )
    private LocalTime closingTime =
            LocalTime.of(22, 0);

    @Column(
            name = "reservation_duration_minutes",
            nullable = false
    )
    private Integer reservationDurationMinutes = 90;

    @Column(
            name = "slot_interval_minutes",
            nullable = false
    )
    private Integer slotIntervalMinutes = 30;

    @Column(
            name = "advance_booking_days",
            nullable = false
    )
    private Integer advanceBookingDays = 30;

    @Column(
            name = "minimum_advance_minutes",
            nullable = false
    )
    private Integer minimumAdvanceMinutes = 60;

    @Column(
            name = "late_arrival_minutes",
            nullable = false
    )
    private Integer lateArrivalMinutes = 15;

    @Column(
            name = "pending_expiry_minutes",
            nullable = false
    )
    private Integer pendingExpiryMinutes = 60;

    @Column(
            name = "maximum_guests",
            nullable = false
    )
    private Integer maximumGuests = 20;

    @Column(
            name = "auto_confirm",
            nullable = false
    )
    private boolean autoConfirm = false;

    @Column(
            name = "time_zone",
            nullable = false,
            length = 50
    )
    private String timeZone = "Asia/Colombo";

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private Instant createdAt;

    @Column(
            name = "updated_at",
            nullable = false
    )
    private Instant updatedAt;

    @Version
    @Column(nullable = false)
    private Long version;

    @PrePersist
    protected void onCreate() {

        Instant now = Instant.now();

        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {

        updatedAt = Instant.now();
    }
}