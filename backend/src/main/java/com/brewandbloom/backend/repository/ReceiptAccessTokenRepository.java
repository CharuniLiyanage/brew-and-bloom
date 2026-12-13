
package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.ReceiptAccessToken;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReceiptAccessTokenRepository
        extends JpaRepository<ReceiptAccessToken, UUID> {

    Optional<ReceiptAccessToken> findByTokenHash(
            String tokenHash
    );

    long countByBill_Id(UUID billId);
}
