package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CustomizationGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CustomizationGroupRepository
        extends JpaRepository<CustomizationGroup, UUID> {

    Optional<CustomizationGroup> findBySlug(String slug);

    Optional<CustomizationGroup> findBySlugAndActiveTrue(
            String slug
    );

    Optional<CustomizationGroup> findByNameIgnoreCase(
            String name
    );

    boolean existsByNameIgnoreCase(String name);

    boolean existsBySlug(String slug);

    boolean existsByNameIgnoreCaseAndIdNot(
            String name,
            UUID id
    );

    boolean existsBySlugAndIdNot(
            String slug,
            UUID id
    );

    List<CustomizationGroup> findAllByOrderByDisplayOrderAscNameAsc();

    List<CustomizationGroup> findByActiveTrueOrderByDisplayOrderAscNameAsc();

    List<CustomizationGroup> findByActiveFalseOrderByDisplayOrderAscNameAsc();

    long countByActiveTrue();

    long countByActiveFalse();
}