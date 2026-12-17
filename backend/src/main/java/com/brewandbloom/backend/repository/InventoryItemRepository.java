package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.InventoryItem;
import org.springframework.data.jpa.repository.JpaRepository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InventoryItemRepository
        extends JpaRepository<InventoryItem, UUID> {

    List<InventoryItem> findAllByOrderByNameAsc();

    List<InventoryItem> findAllByActiveTrueOrderByNameAsc();

    List<InventoryItem> findAllByActiveFalseOrderByNameAsc();

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, UUID id);

    long countByActiveTrue();

    @Query("""
            SELECT i
            FROM InventoryItem i
            WHERE i.active = true
              AND i.currentStock <= i.reorderLevel
            ORDER BY i.name ASC
            """)
    List<InventoryItem> findLowStockItems();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT i
            FROM InventoryItem i
            WHERE i.id = :id
            """)
    Optional<InventoryItem> findByIdForUpdate(
            @Param("id") UUID id
    );

    // All stock writers must lock requested rows in this same stable order.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT i
            FROM InventoryItem i
            WHERE i.id IN :ids
            ORDER BY i.id ASC
            """)
    List<InventoryItem> findAllByIdsForUpdate(
            @Param("ids") Collection<UUID> ids
    );
}
