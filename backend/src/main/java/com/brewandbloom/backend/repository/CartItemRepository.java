package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CartItemRepository
        extends JpaRepository<CartItem, UUID> {

    List<CartItem> findByCart_IdOrderByCreatedAtAsc(
            UUID cartId
    );

    Optional<CartItem> findByIdAndCart_Id(
            UUID itemId,
            UUID cartId
    );

    Optional<CartItem> findByIdAndCart_User_Id(
            UUID itemId,
            UUID userId
    );

    long countByCart_Id(UUID cartId);

    boolean existsByIdAndCart_Id(
            UUID itemId,
            UUID cartId
    );

    @Query("""
            SELECT COALESCE(SUM(ci.quantity), 0)
            FROM CartItem ci
            WHERE ci.cart.id = :cartId
            """)
    long sumQuantityByCartId(
            @Param("cartId") UUID cartId
    );
}