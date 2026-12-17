package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CustomizationOptionRecipeItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface CustomizationOptionRecipeItemRepository
        extends JpaRepository<CustomizationOptionRecipeItem, UUID> {

    @EntityGraph(attributePaths = {"inventoryItem", "product", "productSize"})
    List<CustomizationOptionRecipeItem> findByCustomizationOption_Id(
            UUID optionId
    );

    @EntityGraph(attributePaths = {"inventoryItem", "product", "productSize"})
    List<CustomizationOptionRecipeItem> findByCustomizationOption_IdIn(
            Collection<UUID> optionIds
    );

    @EntityGraph(attributePaths = "inventoryItem")
    List<CustomizationOptionRecipeItem>
    findByCustomizationOption_IdAndProductIsNullAndProductSizeIsNullOrderByInventoryItem_NameAsc(
            UUID optionId
    );

    @EntityGraph(attributePaths = "inventoryItem")
    List<CustomizationOptionRecipeItem>
    findByCustomizationOption_IdAndProduct_IdAndProductSizeIsNullOrderByInventoryItem_NameAsc(
            UUID optionId,
            UUID productId
    );

    @EntityGraph(attributePaths = "inventoryItem")
    List<CustomizationOptionRecipeItem>
    findByCustomizationOption_IdAndProductIsNullAndProductSize_IdOrderByInventoryItem_NameAsc(
            UUID optionId,
            UUID productSizeId
    );

    boolean existsByCustomizationOption_Id(UUID optionId);

    boolean existsByInventoryItem_Id(UUID inventoryItemId);
}
