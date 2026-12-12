package com.brewandbloom.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(
        name = "cart_item_customizations",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_cart_item_customization",
                        columnNames = {
                                "cart_item_id",
                                "customization_option_id"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_cart_customizations_option_id",
                        columnList = "customization_option_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class CartItemCustomization {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "cart_item_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_cart_customizations_item"
            )
    )
    private CartItem cartItem;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "customization_option_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_cart_customizations_option"
            )
    )
    private CustomizationOption customizationOption;
}