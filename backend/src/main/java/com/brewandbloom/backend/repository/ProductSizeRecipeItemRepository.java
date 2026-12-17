package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ProductSizeRecipeItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ProductSizeRecipeItemRepository
        extends JpaRepository<ProductSizeRecipeItem, UUID> {

    @EntityGraph(attributePaths = "inventoryItem")
    List<ProductSizeRecipeItem> findByProductSize_IdOrderByInventoryItem_NameAsc(
            UUID productSizeId
    );

    @EntityGraph(attributePaths = "inventoryItem")
    List<ProductSizeRecipeItem> findByProductSize_IdIn(
            Collection<UUID> productSizeIds
    );

    boolean existsByProductSize_Id(UUID productSizeId);

    boolean existsByInventoryItem_Id(UUID inventoryItemId);
}
