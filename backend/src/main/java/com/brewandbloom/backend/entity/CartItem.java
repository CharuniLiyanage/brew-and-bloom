package com.brewandbloom.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "cart_items",
        indexes = {
                @Index(
                        name = "idx_cart_items_cart_id",
                        columnList = "cart_id"
                ),
                @Index(
                        name = "idx_cart_items_product_id",
                        columnList = "product_id"
                ),
                @Index(
                        name = "idx_cart_items_product_size_id",
                        columnList = "product_size_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "cart_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_cart_items_cart"
            )
    )
    private Cart cart;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "product_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_cart_items_product"
            )
    )
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "product_size_id",
            foreignKey = @ForeignKey(
                    name = "fk_cart_items_product_size"
            )
    )
    private ProductSize productSize;

    @Min(1)
    @Max(20)
    @Column(nullable = false)
    private int quantity = 1;

    @Size(max = 500)
    @Column(
            name = "special_instructions",
            length = 500
    )
    private String specialInstructions;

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