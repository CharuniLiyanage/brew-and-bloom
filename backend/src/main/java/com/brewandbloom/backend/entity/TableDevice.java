package com.brewandbloom.backend.entity;

import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "table_devices",
        indexes = {
                @Index(
                        name = "idx_table_devices_table",
                        columnList = "table_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class TableDevice {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "table_id", nullable = false)
    private CafeTable table;

    @Column(
            name = "device_name",
            nullable = false,
            length = 100
    )
    private String deviceName;

    @JsonIgnore
    @Column(
            name = "credential_hash",
            nullable = false,
            length = 255
    )
    private String credentialHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TableDeviceStatus status =
            TableDeviceStatus.ACTIVE;

    @Column(
            name = "registered_at",
            nullable = false,
            updatable = false
    )
    private Instant registeredAt;

    @Column(name = "last_seen_at")
    private Instant lastSeenAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    @PrePersist
    protected void onCreate() {

        Instant now = Instant.now();

        registeredAt = now;
        lastSeenAt = now;
    }
}