package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CategoryRepository
        extends JpaRepository<Category, UUID> {

    Optional<Category> findBySlug(String slug);

    Optional<Category> findBySlugAndActiveTrue(String slug);

    Optional<Category> findByNameIgnoreCase(String name);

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

    List<Category> findAllByOrderByDisplayOrderAscNameAsc();

    List<Category> findByActiveTrueOrderByDisplayOrderAscNameAsc();

    List<Category> findByActiveFalseOrderByDisplayOrderAscNameAsc();

    long countByActiveTrue();

    long countByActiveFalse();
}