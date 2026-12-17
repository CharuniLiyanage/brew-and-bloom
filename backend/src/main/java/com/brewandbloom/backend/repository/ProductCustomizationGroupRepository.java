package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ProductCustomizationGroup;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductCustomizationGroupRepository
        extends JpaRepository<ProductCustomizationGroup, UUID> {

    @EntityGraph(attributePaths = "customizationGroup")
    List<ProductCustomizationGroup> findByProduct_IdOrderByDisplayOrderAscCustomizationGroup_NameAsc(
            UUID productId
    );

    @EntityGraph(attributePaths = "customizationGroup")
    List<ProductCustomizationGroup> findByProduct_IdAndActiveTrueAndCustomizationGroup_ActiveTrueOrderByDisplayOrderAscCustomizationGroup_NameAsc(
            UUID productId
    );

    List<ProductCustomizationGroup> findByCustomizationGroup_Id(
            UUID groupId
    );

    List<ProductCustomizationGroup> findByCustomizationGroup_IdAndActiveTrue(
            UUID groupId
    );

    Optional<ProductCustomizationGroup> findByProduct_IdAndCustomizationGroup_Id(
            UUID productId,
            UUID groupId
    );

    Optional<ProductCustomizationGroup> findByIdAndProduct_Id(
            UUID id,
            UUID productId
    );

    boolean existsByProduct_IdAndCustomizationGroup_Id(
            UUID productId,
            UUID groupId
    );

    boolean existsByProduct_IdAndCustomizationGroup_IdAndActiveTrueAndCustomizationGroup_ActiveTrue(
            UUID productId,
            UUID groupId
    );

    long countByProduct_Id(
            UUID productId
    );

    long countByProduct_IdAndActiveTrueAndCustomizationGroup_ActiveTrue(
            UUID productId
    );

    long countByCustomizationGroup_Id(
            UUID groupId
    );

    @Query("""
            select distinct a.product.id from ProductCustomizationGroup a
            where a.product.id in :productIds
              and a.active = true
              and a.customizationGroup.active = true
            """)
    List<UUID> findProductIdsWithActiveGroups(
            @Param("productIds") Collection<UUID> productIds
    );
}
