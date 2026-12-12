package com.brewandbloom.backend.util;

import com.brewandbloom.backend.entity.Product;
import com.brewandbloom.backend.entity.CustomizationGroup;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class MenuWriteLock {

    private final EntityManager entityManager;

    @Transactional(propagation = Propagation.MANDATORY)
    public Product lockProduct(UUID productId) {

        Product product = entityManager.find(
                Product.class,
                productId,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (product == null) {
            throw new ResourceNotFoundException(
                    "Product not found"
            );
        }

        return product;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public CustomizationGroup lockGroup(UUID groupId) {

        CustomizationGroup group = entityManager.find(
                CustomizationGroup.class,
                groupId,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (group == null) {
            throw new ResourceNotFoundException(
                    "Customization group not found"
            );
        }

        return group;
    }
}