package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ProductCustomizationGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductCustomizationGroupRepository
        extends JpaRepository<ProductCustomizationGroup, UUID> {

    List<ProductCustomizationGroup> findByProduct_IdOrderByDisplayOrderAscCustomizationGroup_NameAsc(
            UUID productId
    );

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
}