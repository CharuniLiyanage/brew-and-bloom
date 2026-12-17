package com.brewandbloom.backend.entity;

import com.brewandbloom.backend.enums.ReservationStatus;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "reservations",
        indexes = {
                @Index(
                        name = "idx_reservations_table",
                        columnList = "table_id"
                ),
                @Index(
                        name = "idx_reservations_status",
                        columnList = "status"
                ),
                @Index(
                        name = "idx_reservations_start",
                        columnList = "start_at"
                ),
                @Index(
                        name = "idx_reservations_customer",
                        columnList = "customer_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(
            name = "reservation_reference",
            nullable = false,
            unique = true,
            length = 50
    )
    private String reservationReference;

    // Secure token hash for guest reservation access

    @Column(
            name = "access_token_hash",
            nullable = false,
            unique = true,
            length = 64
    )
    private String accessTokenHash;

    // Registered customer is optional

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private User customer;

    @Column(
            name = "customer_name",
            nullable = false,
            length = 150
    )
    private String customerName;

    @Column(
            name = "customer_email",
            nullable = false,
            length = 255
    )
    private String customerEmail;

    @Column(
            name = "customer_phone",
            nullable = false,
            length = 20
    )
    private String customerPhone;

    // Allocated cafe table

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "table_id",
            nullable = false
    )
    private CafeTable table;

    @Column(
            name = "guest_count",
            nullable = false
    )
    private Integer guestCount;

    @Column(
            name = "start_at",
            nullable = false
    )
    private Instant startAt;

    @Column(
            name = "end_at",
            nullable = false
    )
    private Instant endAt;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private ReservationStatus status =
            ReservationStatus.PENDING;

    @Column(
            name = "special_requests",
            length = 1000
    )
    private String specialRequests;

    @Column(
            name = "staff_notes",
            length = 1000
    )
    private String staffNotes;

    // Pending reservation expiration

    @Column(
            name = "expires_at",
            nullable = false
    )
    private Instant expiresAt;

    // Approval information

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "confirmed_by")
    private User confirmedBy;

    @Column(name = "confirmed_at")
    private Instant confirmedAt;

    // Customer arrival information

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "checked_in_by")
    private User checkedInBy;

    @Column(name = "checked_in_at")
    private Instant checkedInAt;

    // Existing table session integration

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "table_session_id",
            unique = true
    )
    private TableSession tableSession;

    // Completion information

    @Column(name = "completed_at")
    private Instant completedAt;

    // Cancellation information

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Column(
            name = "cancellation_reason",
            length = 500
    )
    private String cancellationReason;

    // Audit timestamps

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

    public boolean isBlocking() {

        return status == ReservationStatus.PENDING
                || status == ReservationStatus.CONFIRMED
                || status == ReservationStatus.CHECKED_IN;
    }

    public boolean isTerminal() {

        return status == ReservationStatus.COMPLETED
                || status == ReservationStatus.CANCELLED
                || status == ReservationStatus.REJECTED
                || status == ReservationStatus.NO_SHOW
                || status == ReservationStatus.EXPIRED;
    }
}