package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Payment;
import com.brewandbloom.backend.enums.PaymentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository
        extends JpaRepository<Payment, UUID> {

    Optional<Payment> findByPaymentNumber(
            String paymentNumber
    );

    boolean existsByPaymentNumber(
            String paymentNumber
    );

    Optional<Payment> findByBill_IdAndRequestId(
            UUID billId,
            UUID requestId
    );

    List<Payment> findByBill_IdOrderByCreatedAtDesc(
            UUID billId
    );

    List<Payment> findByStatusOrderByCreatedAtDesc(
            PaymentStatus status
    );

    boolean existsByBill_IdAndStatus(
            UUID billId,
            PaymentStatus status
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p
            FROM Payment p
            WHERE p.id = :paymentId
            """)
    Optional<Payment> findByIdForUpdate(
            @Param("paymentId") UUID paymentId
    );

    @Query("""
            SELECT SUM(p.amount)
            FROM Payment p
            WHERE p.bill.id = :billId
              AND p.status = :status
            """)
    BigDecimal sumAmountByBillIdAndStatus(
            @Param("billId") UUID billId,
            @Param("status") PaymentStatus status
    );
}