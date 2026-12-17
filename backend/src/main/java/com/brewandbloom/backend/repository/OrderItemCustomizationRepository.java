package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.OrderItemCustomization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface OrderItemCustomizationRepository
        extends JpaRepository<OrderItemCustomization, UUID> {

    List<OrderItemCustomization> findByOrderItem_Id(
            UUID orderItemId
    );

    List<OrderItemCustomization> findByOrderItem_IdIn(
            Collection<UUID> orderItemIds
    );
}