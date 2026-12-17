package com.brewandbloom.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(
        name = "product_customization_groups",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_product_customization_group",
                        columnNames = {
                                "product_id",
                                "group_id"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_pcg_product",
                        columnList = "product_id"
                ),
                @Index(
                        name = "idx_pcg_group",
                        columnList = "group_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class ProductCustomizationGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    private CustomizationGroup customizationGroup;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;
}