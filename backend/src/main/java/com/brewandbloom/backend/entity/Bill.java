package com.brewandbloom.backend.entity;

import com.brewandbloom.backend.enums.BillStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "bills",
        indexes = {
                @Index(
                        name = "idx_bills_status",
                        columnList = "status"
                ),
                @Index(
                        name = "idx_bills_created_at",
                        columnList = "created_at"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(
            name = "bill_number",
            nullable = false,
            unique = true,
            length = 50,
            updatable = false
    )
    private String billNumber;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "table_session_id",
            nullable = false,
            unique = true,
            updatable = false
    )
    private TableSession tableSession;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private BillStatus status = BillStatus.UNPAID;

    @Column(
            nullable = false,
            precision = 19,
            scale = 2
    )
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Column(
            name = "service_charge",
            nullable = false,
            precision = 19,
            scale = 2,
            updatable = false
    )
    private BigDecimal serviceCharge = BigDecimal.ZERO;

    @Column(
            name = "service_charge_rate",
            nullable = false,
            precision = 5,
            scale = 2,
            updatable = false
    )
    private BigDecimal serviceChargeRate = BigDecimal.ZERO;

    @Column(
            name = "total_amount",
            nullable = false,
            precision = 19,
            scale = 2
    )
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Column(
            name = "paid_amount",
            nullable = false,
            precision = 19,
            scale = 2
    )
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @Column(nullable = false, length = 3)
    private String currency = "LKR";

    @Column(name = "paid_at")
    private Instant paidAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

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