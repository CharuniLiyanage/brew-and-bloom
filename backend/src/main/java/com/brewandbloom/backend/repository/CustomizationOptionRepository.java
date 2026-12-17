package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CustomizationOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CustomizationOptionRepository
        extends JpaRepository<CustomizationOption, UUID> {

    List<CustomizationOption> findByCustomizationGroup_IdOrderByDisplayOrderAscNameAsc(
            UUID groupId
    );

    List<CustomizationOption> findByCustomizationGroup_IdAndActiveTrueOrderByDisplayOrderAscNameAsc(
            UUID groupId
    );

    List<CustomizationOption> findByCustomizationGroup_IdAndActiveTrueAndAvailableTrueOrderByDisplayOrderAscNameAsc(
            UUID groupId
    );

    List<CustomizationOption> findByCustomizationGroup_IdAndDefaultOptionTrueAndActiveTrueAndAvailableTrueOrderByDisplayOrderAscNameAsc(
            UUID groupId
    );

    Optional<CustomizationOption> findByIdAndCustomizationGroup_Id(
            UUID id,
            UUID groupId
    );

    Optional<CustomizationOption> findByIdAndCustomizationGroup_IdAndActiveTrueAndAvailableTrue(
            UUID id,
            UUID groupId
    );

    boolean existsByCustomizationGroup_IdAndNameIgnoreCase(
            UUID groupId,
            String name
    );

    boolean existsByCustomizationGroup_IdAndNameIgnoreCaseAndIdNot(
            UUID groupId,
            String name,
            UUID id
    );

    long countByCustomizationGroup_Id(
            UUID groupId
    );

    long countByCustomizationGroup_IdAndActiveTrue(
            UUID groupId
    );

    long countByCustomizationGroup_IdAndActiveTrueAndAvailableTrue(
            UUID groupId
    );

    long countByCustomizationGroup_IdAndDefaultOptionTrueAndActiveTrueAndAvailableTrue(
            UUID groupId
    );

    long countByCustomizationGroup_IdAndDefaultOptionTrueAndActiveTrueAndAvailableTrueAndIdNot(
            UUID groupId,
            UUID id
    );

    List<CustomizationOption> findByCustomizationGroup_IdInOrderByDisplayOrderAscNameAsc(
            Collection<UUID> groupIds
    );

    List<CustomizationOption> findByCustomizationGroup_IdInAndActiveTrueAndAvailableTrueOrderByDisplayOrderAscNameAsc(
            Collection<UUID> groupIds
    );
}
