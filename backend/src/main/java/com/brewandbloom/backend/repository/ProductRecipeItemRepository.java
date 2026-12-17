package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ProductRecipeItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ProductRecipeItemRepository
        extends JpaRepository<ProductRecipeItem, UUID> {

    @EntityGraph(attributePaths = "inventoryItem")
    List<ProductRecipeItem> findByProduct_IdOrderByInventoryItem_NameAsc(
            UUID productId
    );

    @EntityGraph(attributePaths = "inventoryItem")
    List<ProductRecipeItem> findByProduct_IdIn(
            Collection<UUID> productIds
    );

    boolean existsByProduct_Id(UUID productId);

    boolean existsByInventoryItem_Id(UUID inventoryItemId);
}
