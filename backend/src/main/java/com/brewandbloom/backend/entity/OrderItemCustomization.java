package com.brewandbloom.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(
        name = "order_item_customizations",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_order_item_customization",
                        columnNames = {
                                "order_item_id",
                                "customization_option_id"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_order_customizations_option",
                        columnList = "customization_option_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class OrderItemCustomization {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "order_item_id",
            nullable = false
    )
    private OrderItem orderItem;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "customization_option_id",
            nullable = false
    )
    private CustomizationOption customizationOption;

    @Column(name = "group_id", nullable = false)
    private UUID groupId;

    @Column(
            name = "group_name",
            nullable = false,
            length = 150
    )
    private String groupName;

    @Column(
            name = "option_name",
            nullable = false,
            length = 100
    )
    private String optionName;

    @Column(
            name = "additional_price",
            nullable = false,
            precision = 19,
            scale = 2
    )
    private BigDecimal additionalPrice = BigDecimal.ZERO;

    @Column(
            name = "image_url",
            columnDefinition = "TEXT"
    )
    private String imageUrl;
}