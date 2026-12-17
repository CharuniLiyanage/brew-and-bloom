package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface OrderItemRepository
        extends JpaRepository<OrderItem, UUID> {

    List<OrderItem> findByOrder_IdOrderByCreatedAtAsc(
            UUID orderId
    );

    List<OrderItem> findByOrder_IdIn(
            Collection<UUID> orderIds
    );

    long countByOrder_Id(UUID orderId);
}