package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.SubmitReviewRequest;
import com.brewandbloom.backend.dto.response.CustomerReviewResponse;
import com.brewandbloom.backend.dto.response.ReviewSummaryResponse;
import com.brewandbloom.backend.dto.response.SessionCompletionResponse;

import com.brewandbloom.backend.entity.Bill;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.CustomerReview;
import com.brewandbloom.backend.entity.Payment;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.TableSession;

import com.brewandbloom.backend.enums.BillStatus;
import com.brewandbloom.backend.enums.ReviewPublicationStatus;
import com.brewandbloom.backend.enums.PaymentStatus;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.BillRepository;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.CustomerReviewRepository;
import com.brewandbloom.backend.repository.PaymentRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;

import com.brewandbloom.backend.security.DevicePrincipal;
import com.brewandbloom.backend.service.CustomerReviewService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.BadCredentialsException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerReviewServiceImpl
        implements CustomerReviewService {

    private final CustomerReviewRepository reviewRepository;

    private final BillRepository billRepository;

    private final PaymentRepository paymentRepository;

    private final TableSessionRepository sessionRepository;

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private static final Duration COMPLETION_WINDOW =
            Duration.ofMinutes(10);

    // ==========================================
    // KIOSK: PAYMENT COMPLETION
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public SessionCompletionResponse getCompletion(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session = lockOwnedSession(
                principal,
                sessionId
        );

        Bill bill = getBill(session.getId());

        // Payment has not been confirmed yet.

        if (session.getStatus()
                == TableSessionStatus.BILL_REQUESTED
                && bill.getStatus() == BillStatus.UNPAID) {

            return buildCompletion(
                    session,
                    bill,
                    null,
                    false,
                    false
            );
        }

        Payment payment = requireConfirmedPayment(
                session,
                bill
        );

        boolean reviewSubmitted =
                reviewRepository.existsByBill_Id(
                        bill.getId()
                );

        return buildCompletion(
                session,
                bill,
                payment,
                reviewSubmitted,
                !reviewSubmitted
        );
    }

    // ==========================================
    // KIOSK: SUBMIT CUSTOMER REVIEW
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public CustomerReviewResponse submitReview(
            DevicePrincipal principal,
            UUID sessionId,
            SubmitReviewRequest request
    ) {

        validateReview(request);

        TableSession session = lockOwnedSession(
                principal,
                sessionId
        );

        Bill bill = getBill(session.getId());

        requireConfirmedPayment(session, bill);

        String comment = normalizeComment(
                request.comment()
        );

        boolean publicationConsent =
                request.publicationConsent()
                        && comment != null;

        var existingReview =
                reviewRepository.findByBill_Id(
                        bill.getId()
                );

        // Support safe retries without duplicate reviews.

        if (existingReview.isPresent()) {

            CustomerReview existing =
                    existingReview.get();

            boolean sameReview =
                    Objects.equals(
                            existing.getFoodRating(),
                            request.foodRating()
                    )
                            && Objects.equals(
                            existing.getServiceRating(),
                            request.serviceRating()
                    )
                            && Objects.equals(
                            existing.getComment(),
                            comment
                    )
                            && existing.isPublicationConsent()
                            == publicationConsent;

            if (!sameReview) {

                throw new BusinessRuleException(
                        "A review has already been submitted"
                );
            }

            return mapReview(existing);
        }

        CustomerReview review = new CustomerReview();

        review.setBill(bill);

        review.setFoodRating(request.foodRating());

        review.setServiceRating(
                request.serviceRating()
        );

        review.setComment(comment);

        review.setPublicationConsent(
                publicationConsent
        );

        review.setPublicationStatus(
                publicationConsent
                        ? ReviewPublicationStatus.PENDING
                        : ReviewPublicationStatus.HIDDEN
        );

        CustomerReview savedReview =
                reviewRepository.saveAndFlush(review);

        return mapReview(savedReview);
    }

    // ==========================================
    // ADMIN: GET ALL REVIEWS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public List<CustomerReviewResponse> getReviews() {

        return reviewRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapReview)
                .toList();
    }

    // ==========================================
    // ADMIN: RATING SUMMARY
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize("hasRole('ADMIN')")
    public ReviewSummaryResponse getSummary() {

        long totalReviews =
                reviewRepository.count();

        Double foodAverage =
                reviewRepository.averageFoodRating();

        Double serviceAverage =
                reviewRepository.averageServiceRating();

        double food = foodAverage == null
                ? 0.0
                : foodAverage;

        double service = serviceAverage == null
                ? 0.0
                : serviceAverage;

        return new ReviewSummaryResponse(
                totalReviews,
                roundRating(food),
                roundRating(service),
                roundRating((food + service) / 2.0)
        );
    }

    // ==========================================
    // SESSION OWNERSHIP AND SECURITY
    // ==========================================

    private TableSession lockOwnedSession(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        if (principal == null) {

            throw new BadCredentialsException(
                    "Device authentication required"
            );
        }

        if (sessionId == null) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        CafeTable table = tableRepository
                .findByIdForUpdate(principal.tableId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        TableDevice device = deviceRepository
                .findByIdForUpdate(principal.deviceId())
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Device not registered"
                        )
                );

        if (device.getStatus()
                != TableDeviceStatus.ACTIVE
                || !device.getTable().getId()
                .equals(table.getId())) {

            throw new BadCredentialsException(
                    "Invalid device assignment"
            );
        }

        List<TableSession> sessions =
                sessionRepository
                        .findByTable_IdOrderByStartedAtDesc(
                                table.getId()
                        );

        // Only the latest session can access completion.

        if (sessions.isEmpty()
                || !sessions.getFirst().getId()
                .equals(sessionId)) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        TableSession session = sessionRepository
                .findByIdForUpdate(sessionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Session not found"
                        )
                );

        if (!session.getTable().getId()
                .equals(table.getId())
                || !session.getDevice().getId()
                .equals(device.getId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        if (session.getStatus()
                != TableSessionStatus.BILL_REQUESTED
                && session.getStatus()
                != TableSessionStatus.CLOSED) {

            throw new BusinessRuleException(
                    "Session is not eligible for completion"
            );
        }

        if (session.getStatus()
                == TableSessionStatus.CLOSED) {

            Instant endedAt = session.getEndedAt();

            if (endedAt == null
                    || !Instant.now().isBefore(
                    endedAt.plus(COMPLETION_WINDOW)
            )) {

                throw new BusinessRuleException(
                        "Session completion has expired"
                );
            }
        }

        return session;
    }

    // ==========================================
    // BILL AND PAYMENT VALIDATION
    // ==========================================

    private Bill getBill(UUID sessionId) {

        return billRepository
                .findBySessionIdForUpdate(sessionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bill not found"
                        )
                );
    }

    private Payment requireConfirmedPayment(
            TableSession session,
            Bill bill
    ) {

        if (session.getStatus()
                != TableSessionStatus.CLOSED
                || bill.getStatus() != BillStatus.PAID
                || bill.getPaidAt() == null
                || bill.getPaidAmount() == null
                || bill.getTotalAmount() == null
                || bill.getPaidAmount().compareTo(
                bill.getTotalAmount()
        ) != 0) {

            throw new BusinessRuleException(
                    "Payment has not been completed"
            );
        }

        List<Payment> confirmedPayments =
                paymentRepository
                        .findByBill_IdOrderByCreatedAtDesc(
                                bill.getId()
                        )
                        .stream()
                        .filter(payment ->
                                payment.getStatus()
                                        == PaymentStatus.CONFIRMED
                        )
                        .toList();

        if (confirmedPayments.size() != 1) {

            throw new BusinessRuleException(
                    "Payment confirmation is inconsistent"
            );
        }

        Payment payment = confirmedPayments.getFirst();

        if (payment.getAmount() == null
                || payment.getConfirmedAt() == null
                || payment.getPaymentMethod() == null
                || payment.getAmount().compareTo(
                bill.getTotalAmount()
        ) != 0
                || !"LKR".equals(payment.getCurrency())
                || !"LKR".equals(bill.getCurrency())) {

            throw new BusinessRuleException(
                    "Payment amount is inconsistent"
            );
        }

        return payment;
    }

    // ==========================================
    // REVIEW VALIDATION
    // ==========================================

    private void validateReview(
            SubmitReviewRequest request
    ) {

        if (request == null
                || request.foodRating() == null
                || request.serviceRating() == null
                || request.foodRating() < 1
                || request.foodRating() > 5
                || request.serviceRating() < 1
                || request.serviceRating() > 5) {

            throw new BusinessRuleException(
                    "Ratings must be between 1 and 5"
            );
        }

        if (request.comment() != null
                && request.comment().length() > 500) {

            throw new BusinessRuleException(
                    "Comment cannot exceed 500 characters"
            );
        }
    }

    private String normalizeComment(String comment) {

        if (comment == null || comment.isBlank()) {
            return null;
        }

        return comment.strip();
    }

    // ==========================================
    // RESPONSE MAPPING
    // ==========================================

    private CustomerReviewResponse mapReview(
            CustomerReview review
    ) {

        Bill bill = review.getBill();

        TableSession session = bill.getTableSession();

        return new CustomerReviewResponse(

                review.getId(),

                bill.getId(),

                bill.getBillNumber(),

                session.getId(),

                session.getTable().getTableNumber(),

                review.getFoodRating(),

                review.getServiceRating(),

                review.getComment(),

                review.getCreatedAt(),

                review.isPublicationConsent(),

                review.getPublicationStatus()
        );
    }

    private SessionCompletionResponse buildCompletion(
            TableSession session,
            Bill bill,
            Payment payment,
            boolean reviewSubmitted,
            boolean reviewAllowed
    ) {

        return new SessionCompletionResponse(

                session.getId(),

                session.getStatus(),

                bill.getId(),

                bill.getBillNumber(),

                payment != null,

                bill.getSubtotal(),

                bill.getServiceCharge(),

                bill.getTotalAmount(),

                bill.getPaidAmount(),

                bill.getCurrency(),

                payment == null
                        ? null
                        : payment.getPaymentMethod(),

                bill.getPaidAt(),

                reviewSubmitted,

                reviewAllowed
        );
    }

    private double roundRating(double value) {

        return Math.round(value * 100.0) / 100.0;
    }
}