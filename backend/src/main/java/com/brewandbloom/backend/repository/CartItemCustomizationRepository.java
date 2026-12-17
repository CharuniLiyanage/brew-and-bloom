package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CartItemCustomization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CartItemCustomizationRepository
        extends JpaRepository<CartItemCustomization, UUID> {

    List<CartItemCustomization> findByCartItem_Id(
            UUID cartItemId
    );

    List<CartItemCustomization> findByCartItem_Cart_Id(
            UUID cartId
    );

    boolean existsByCartItem_IdAndCustomizationOption_Id(
            UUID cartItemId,
            UUID customizationOptionId
    );

    long countByCartItem_Id(
            UUID cartItemId
    );

    void deleteByCartItem_Id(
            UUID cartItemId
    );

    void deleteByCartItem_Cart_Id(
            UUID cartId
    );
}