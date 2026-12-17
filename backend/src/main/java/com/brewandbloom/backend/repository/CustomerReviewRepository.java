package com.brewandbloom.backend.repository;

import com.brewandbloom.backend.entity.CustomerReview;
import com.brewandbloom.backend.enums.ReviewPublicationStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Lock;

import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CustomerReviewRepository
        extends JpaRepository<CustomerReview, UUID> {

    Optional<CustomerReview> findByBill_Id(UUID billId);

    boolean existsByBill_Id(UUID billId);

    List<CustomerReview> findAllByOrderByCreatedAtDesc();

    @Query("""
            SELECT AVG(r.foodRating)
            FROM CustomerReview r
            """)
    Double averageFoodRating();

    @Query("""
            SELECT AVG(r.serviceRating)
            FROM CustomerReview r
            """)
    Double averageServiceRating();

    Page<CustomerReview>
    findByPublicationConsentTrueAndPublicationStatusAndCommentIsNotNull(
            ReviewPublicationStatus publicationStatus,
            Pageable pageable
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT r
            FROM CustomerReview r
            WHERE r.id = :id
            """)
    Optional<CustomerReview> findByIdForUpdate(
            @Param("id") UUID id
    );
}