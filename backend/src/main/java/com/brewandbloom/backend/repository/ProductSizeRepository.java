package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ProductSize;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductSizeRepository
        extends JpaRepository<ProductSize, UUID> {

    List<ProductSize> findByProduct_IdOrderByDisplayOrderAscNameAsc(
            UUID productId
    );

    List<ProductSize> findByProduct_IdAndAvailableTrueOrderByDisplayOrderAscNameAsc(
            UUID productId
    );

    Optional<ProductSize> findByIdAndProduct_Id(
            UUID id,
            UUID productId
    );

    Optional<ProductSize> findByIdAndProduct_IdAndAvailableTrue(
            UUID id,
            UUID productId
    );

    Optional<ProductSize> findByProduct_IdAndDefaultSizeTrue(
            UUID productId
    );

    Optional<ProductSize> findByProduct_IdAndDefaultSizeTrueAndAvailableTrue(
            UUID productId
    );

    boolean existsByProduct_IdAndNameIgnoreCase(
            UUID productId,
            String name
    );

    boolean existsByProduct_IdAndNameIgnoreCaseAndIdNot(
            UUID productId,
            String name,
            UUID id
    );

    boolean existsByProduct_IdAndDefaultSizeTrue(
            UUID productId
    );

    boolean existsByProduct_IdAndDefaultSizeTrueAndIdNot(
            UUID productId,
            UUID id
    );

    long countByProduct_Id(UUID productId);

    long countByProduct_IdAndAvailableTrue(UUID productId);

    @Query("""
            select distinct s.product.id from ProductSize s
            where s.product.id in :productIds
            """)
    List<UUID> findProductIdsWithSizes(
            @Param("productIds") Collection<UUID> productIds
    );
}
