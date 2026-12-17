package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ServiceRequest;
import com.brewandbloom.backend.enums.ServiceRequestStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ServiceRequestRepository
        extends JpaRepository<ServiceRequest, UUID> {

    Optional<ServiceRequest>
    findFirstByTableSession_IdOrderByCreatedAtDesc(
            UUID sessionId
    );

    Optional<ServiceRequest>
    findByTableSession_IdAndStatusIn(
            UUID sessionId,
            Collection<ServiceRequestStatus> statuses
    );

    List<ServiceRequest>
    findByStatusInAndTableSession_StatusInOrderByCreatedAtAsc(
            Collection<ServiceRequestStatus> requestStatuses,
            Collection<TableSessionStatus> sessionStatuses
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT r
            FROM ServiceRequest r
            WHERE r.id = :requestId
            """)
    Optional<ServiceRequest> findByIdForUpdate(
            @Param("requestId") UUID requestId
    );

    @Query("""
            SELECT r.tableSession.id
            FROM ServiceRequest r
            WHERE r.id = :requestId
            """)
    Optional<UUID> findSessionIdByRequestId(
            @Param("requestId") UUID requestId
    );
}