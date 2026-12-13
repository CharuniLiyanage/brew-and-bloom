package com.brewandbloom.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "carts",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_carts_user",
                        columnNames = "user_id"
                ),
                @UniqueConstraint(
                        name = "uk_carts_table_session",
                        columnNames = "table_session_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            foreignKey = @ForeignKey(
                    name = "fk_carts_user"
            )
    )
    private User user;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "table_session_id",
            foreignKey = @ForeignKey(
                    name = "fk_carts_table_session"
            )
    )
    private TableSession tableSession;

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

        validateOwnership();

        Instant now = Instant.now();

        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {

        validateOwnership();

        updatedAt = Instant.now();
    }

    private void validateOwnership() {

        if ((user == null) == (tableSession == null)) {

            throw new IllegalStateException(
                    "Cart must have exactly one owner"
            );
        }
    }
}