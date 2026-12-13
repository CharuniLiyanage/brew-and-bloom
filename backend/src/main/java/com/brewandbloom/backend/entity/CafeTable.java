package com.brewandbloom.backend.entity;

import com.brewandbloom.backend.enums.TableLocation;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "cafe_tables")
@Getter
@Setter
@NoArgsConstructor
public class CafeTable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(
            name = "table_number",
            nullable = false,
            unique = true,
            length = 20
    )
    private String tableNumber;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "seating_capacity", nullable = false)
    private Integer seatingCapacity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TableLocation location = TableLocation.INDOOR;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "operational_status",
            nullable = false,
            length = 30
    )
    private TableOperationalStatus operationalStatus =
            TableOperationalStatus.OPERATIONAL;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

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