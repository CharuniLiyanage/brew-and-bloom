package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.InventoryStockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import com.brewandbloom.backend.enums.InventoryMovementType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.UUID;

public interface InventoryStockMovementRepository
        extends JpaRepository<InventoryStockMovement, UUID> {

    @EntityGraph(attributePaths = {"inventoryItem", "order", "createdBy"})
    Page<InventoryStockMovement> findAllByOrderByCreatedAtDescIdDesc(
            Pageable pageable
    );

    @EntityGraph(attributePaths = {"inventoryItem", "order", "createdBy"})
    Page<InventoryStockMovement> findByInventoryItem_IdOrderByCreatedAtDescIdDesc(
            UUID inventoryItemId,
            Pageable pageable
    );

    List<InventoryStockMovement> findByOrder_IdAndMovementTypeOrderByIdAsc(
            UUID orderId,
            InventoryMovementType movementType
    );

    boolean existsByOrder_IdAndMovementType(
            UUID orderId,
            InventoryMovementType movementType
    );

    boolean existsByInventoryItem_Id(UUID inventoryItemId);
}
