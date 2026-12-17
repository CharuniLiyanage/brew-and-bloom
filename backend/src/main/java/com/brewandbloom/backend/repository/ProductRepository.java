package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.Product;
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
public interface ProductRepository
        extends JpaRepository<Product, UUID> {

    Optional<Product> findBySlug(String slug);

    @EntityGraph(attributePaths = "category")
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

    @EntityGraph(attributePaths = "category")
    List<Product> findAllByOrderByNameAsc();

    @EntityGraph(attributePaths = "category")
    List<Product> findByCategory_IdOrderByNameAsc(
            UUID categoryId
    );

    @EntityGraph(attributePaths = "category")
    List<Product> findByActiveTrueAndCategory_ActiveTrueOrderByNameAsc();

    @EntityGraph(attributePaths = "category")
    List<Product> findByCategory_SlugAndActiveTrueAndCategory_ActiveTrueOrderByNameAsc(
            String categorySlug
    );

    @EntityGraph(attributePaths = "category")
    List<Product> findByActiveTrueAndAvailableTrueAndCategory_ActiveTrueOrderByNameAsc();

    @EntityGraph(attributePaths = "category")
    List<Product> findByFeaturedTrueAndActiveTrueAndAvailableTrueAndCategory_ActiveTrueOrderByNameAsc();

    @EntityGraph(attributePaths = "category")
    List<Product> findByActiveTrueAndCategory_ActiveTrueAndNameContainingIgnoreCaseOrderByNameAsc(
            String keyword
    );

    long countByActiveTrue();

    long countByActiveFalse();

    long countByActiveTrueAndAvailableTrueAndCategory_ActiveTrue();

    long countByActiveTrueAndAvailableFalseAndCategory_ActiveTrue();

    long countByCategory_Id(UUID categoryId);

    // Return IDs that satisfy all customer-facing customization rules.
    @Query("""
            select p.id
            from Product p
            where p.id in :productIds
              and p.active = true
              and p.available = true
              and p.category.active = true
              and (
                  not exists (
                      select s.id from ProductSize s
                      where s.product.id = p.id
                  )
                  or exists (
                      select s.id from ProductSize s
                      where s.product.id = p.id and s.available = true
                  )
              )
              and exists (
                  select a.id from ProductCustomizationGroup a
                  where a.product.id = p.id
                    and a.active = true
                    and a.customizationGroup.active = true
                    and exists (
                        select o.id from CustomizationOption o
                        where o.customizationGroup.id = a.customizationGroup.id
                          and o.active = true and o.available = true
                    )
              )
              and not exists (
                  select a.id from ProductCustomizationGroup a
                  where a.product.id = p.id
                    and a.active = true
                    and a.customizationGroup.active = true
                    and a.customizationGroup.minSelections > (
                        select count(o.id) from CustomizationOption o
                        where o.customizationGroup.id = a.customizationGroup.id
                          and o.active = true and o.available = true
                    )
              )
            """)
    List<UUID> findUsableCustomizableProductIds(
            @Param("productIds") Collection<UUID> productIds
    );
}
