package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Bill;
import com.brewandbloom.backend.enums.BillStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BillRepository
        extends JpaRepository<Bill, UUID> {

    Optional<Bill> findByBillNumber(
            String billNumber
    );

    boolean existsByBillNumber(
            String billNumber
    );

    Optional<Bill> findByTableSession_Id(
            UUID sessionId
    );

    boolean existsByTableSession_Id(
            UUID sessionId
    );

    boolean existsByTableSession_IdAndStatus(
            UUID sessionId,
            BillStatus status
    );

    List<Bill> findAllByOrderByCreatedAtDesc();

    List<Bill> findByStatusOrderByCreatedAtDesc(
            BillStatus status
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT b
            FROM Bill b
            WHERE b.id = :billId
            """)
    Optional<Bill> findByIdForUpdate(
            @Param("billId") UUID billId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT b
            FROM Bill b
            WHERE b.tableSession.id = :sessionId
            """)
    Optional<Bill> findBySessionIdForUpdate(
            @Param("sessionId") UUID sessionId
    );

    // Read ownership before acquiring entity locks.

    @Query("""
            SELECT b.tableSession.id
            FROM Bill b
            WHERE b.id = :billId
            """)
    List<UUID> findSessionIdsByBillId(
            @Param("billId") UUID billId
    );
}