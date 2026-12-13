package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Order;
import com.brewandbloom.backend.enums.OrderStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository
        extends JpaRepository<Order, UUID> {

    Optional<Order> findByOrderNumber(
            String orderNumber
    );

    boolean existsByOrderNumber(
            String orderNumber
    );

    Optional<Order> findByTableSession_IdAndRequestId(
            UUID sessionId,
            UUID requestId
    );

    List<Order> findByTableSession_IdOrderByCreatedAtDesc(
            UUID sessionId
    );

    List<Order> findAllByOrderByCreatedAtDesc();

    List<Order> findByStatusOrderByCreatedAtAsc(
            OrderStatus status
    );

    List<Order> findByStatusInOrderByCreatedAtAsc(
            Collection<OrderStatus> statuses
    );

    boolean existsByTableSession_IdAndStatusNot(
            UUID sessionId,
            OrderStatus status
    );

    boolean existsByTableSession_IdAndStatusIn(
            UUID sessionId,
            Collection<OrderStatus> statuses
    );

    long countByStatus(OrderStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT o
            FROM CafeOrder o
            WHERE o.id = :orderId
            """)
    Optional<Order> findByIdForUpdate(
            @Param("orderId") UUID orderId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT o
            FROM CafeOrder o
            WHERE o.tableSession.id = :sessionId
            ORDER BY o.id
            """)
    List<Order> findAllBySessionIdForUpdate(
            @Param("sessionId") UUID sessionId
    );

    @Query("""
            SELECT o.tableSession.id
            FROM CafeOrder o
            WHERE o.id = :orderId
            """)
    List<UUID> findSessionIdsByOrderId(
            @Param("orderId") UUID orderId
    );
}