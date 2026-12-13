package com.brewandbloom.backend.entity;

import com.brewandbloom.backend.enums.ReviewPublicationStatus;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "customer_reviews")
@Getter
@Setter
@NoArgsConstructor
public class CustomerReview {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "bill_id",
            nullable = false,
            unique = true,
            updatable = false
    )
    private Bill bill;

    @Column(name = "food_rating", nullable = false)
    private Integer foodRating;

    @Column(name = "service_rating", nullable = false)
    private Integer serviceRating;

    @Column(length = 500)
    private String comment;

    @Column(
            name = "publication_consent",
            nullable = false,
            updatable = false
    )
    private boolean publicationConsent = false;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "publication_status",
            nullable = false,
            length = 20
    )
    private ReviewPublicationStatus publicationStatus =
            ReviewPublicationStatus.HIDDEN;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }
}