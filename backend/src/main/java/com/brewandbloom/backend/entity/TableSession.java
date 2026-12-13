package com.brewandbloom.backend.entity;

import com.brewandbloom.backend.enums.TableSessionStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "table_sessions",
        indexes = {
                @Index(
                        name = "idx_table_sessions_table",
                        columnList = "table_id"
                ),
                @Index(
                        name = "idx_table_sessions_device",
                        columnList = "device_id"
                ),
                @Index(
                        name = "idx_table_sessions_status",
                        columnList = "status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class TableSession {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "table_id", nullable = false)
    private CafeTable table;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "device_id", nullable = false)
    private TableDevice device;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    private User customer;

    @Column(
            name = "session_number",
            nullable = false,
            unique = true,
            length = 50
    )
    private String sessionNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TableSessionStatus status =
            TableSessionStatus.ACTIVE;

    @Column(name = "guest_count", nullable = false)
    private Integer guestCount = 1;

    @Column(
            name = "started_at",
            nullable = false,
            updatable = false
    )
    private Instant startedAt;

    @Column(name = "ended_at")
    private Instant endedAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {

        Instant now = Instant.now();

        startedAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {

        updatedAt = Instant.now();
    }

    public boolean isOpen() {

        return status == TableSessionStatus.ACTIVE
                || status == TableSessionStatus.BILL_REQUESTED;
    }
}