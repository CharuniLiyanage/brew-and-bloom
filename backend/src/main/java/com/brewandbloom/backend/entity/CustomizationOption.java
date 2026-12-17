package com.brewandbloom.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@org.hibernate.annotations.DynamicUpdate
@Table(
        name = "customization_options",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_customization_option_group_name",
                        columnNames = {"group_id", "name"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_customization_options_group",
                        columnList = "group_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class CustomizationOption {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private CustomizationGroup customizationGroup;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(
            name = "additional_price",
            nullable = false,
            precision = 10,
            scale = 2
    )
    private BigDecimal additionalPrice = BigDecimal.ZERO;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "is_default", nullable = false)
    private boolean defaultOption = false;

    @Column(name = "is_available", nullable = false)
    private boolean available = true;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "inventory_tracking_enabled", nullable = false)
    private boolean inventoryTrackingEnabled = false;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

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
