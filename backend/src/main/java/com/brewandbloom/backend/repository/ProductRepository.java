package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductRepository
        extends JpaRepository<Product, UUID> {

    Optional<Product> findBySlug(String slug);

    Optional<Product> findBySlugAndActiveTrueAndCategory_ActiveTrue(
            String slug
    );

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(
            String slug,
            UUID id
    );

    boolean existsByCategory_IdAndNameIgnoreCase(
            UUID categoryId,
            String name
    );

    boolean existsByCategory_IdAndNameIgnoreCaseAndIdNot(
            UUID categoryId,
            String name,
            UUID id
    );

    List<Product> findAllByOrderByNameAsc();

    List<Product> findByCategory_IdOrderByNameAsc(
            UUID categoryId
    );

    List<Product> findByActiveTrueAndCategory_ActiveTrueOrderByNameAsc();

    List<Product> findByCategory_SlugAndActiveTrueAndCategory_ActiveTrueOrderByNameAsc(
            String categorySlug
    );

    List<Product> findByActiveTrueAndAvailableTrueAndCategory_ActiveTrueOrderByNameAsc();

    List<Product> findByFeaturedTrueAndActiveTrueAndAvailableTrueAndCategory_ActiveTrueOrderByNameAsc();

    List<Product> findByActiveTrueAndCategory_ActiveTrueAndNameContainingIgnoreCaseOrderByNameAsc(
            String keyword
    );

    long countByActiveTrue();

    long countByActiveFalse();

    long countByActiveTrueAndAvailableTrueAndCategory_ActiveTrue();

    long countByActiveTrueAndAvailableFalseAndCategory_ActiveTrue();

    long countByCategory_Id(UUID categoryId);
}