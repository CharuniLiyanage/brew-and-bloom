
package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.response.BillResponse;
import com.brewandbloom.backend.dto.response.DigitalReceiptResponse;
import com.brewandbloom.backend.dto.response.ReceiptAccessResponse;
import com.brewandbloom.backend.dto.response.SessionCompletionResponse;

import com.brewandbloom.backend.entity.Bill;
import com.brewandbloom.backend.entity.Payment;
import com.brewandbloom.backend.entity.ReceiptAccessToken;

import com.brewandbloom.backend.enums.BillStatus;
import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.enums.PaymentStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.BillRepository;
import com.brewandbloom.backend.repository.PaymentRepository;
import com.brewandbloom.backend.repository.ReceiptAccessTokenRepository;

import com.brewandbloom.backend.security.DevicePrincipal;

import com.brewandbloom.backend.service.BillResponseMapper;
import com.brewandbloom.backend.service.CustomerReviewService;
import com.brewandbloom.backend.service.DigitalReceiptService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;

import java.time.Duration;
import java.time.Instant;

import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DigitalReceiptServiceImpl
        implements DigitalReceiptService {

    private final ReceiptAccessTokenRepository tokenRepository;

    private final BillRepository billRepository;

    private final PaymentRepository paymentRepository;

    private final CustomerReviewService customerReviewService;

    private final BillResponseMapper billResponseMapper;

    private static final SecureRandom SECURE_RANDOM =
            new SecureRandom();

    private static final Duration RECEIPT_VALIDITY =
            Duration.ofDays(30);

    private static final int MAX_TOKENS_PER_BILL = 10;

    // ==========================================
    // ISSUE RECEIPT ACCESS
    // ==========================================

    @Override
    @Transactional
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public ReceiptAccessResponse issueReceiptAccess(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        // Reuse existing session ownership and payment
        // validation. Locks remain held in this transaction.

        SessionCompletionResponse completion =
                customerReviewService.getCompletion(
                        principal,
                        sessionId
                );

        if (!completion.paymentSuccessful()
                || completion.sessionStatus()
                != TableSessionStatus.CLOSED) {

            throw new BusinessRuleException(
                    "Receipt is available only after payment"
            );
        }

        Bill bill = billRepository
                .findByIdForUpdate(completion.billId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bill not found"
                        )
                );

        requireConfirmedPayment(bill);

        if (tokenRepository.countByBill_Id(
                bill.getId()
        ) >= MAX_TOKENS_PER_BILL) {

            throw new BusinessRuleException(
                    "Receipt link limit reached. "
                            + "Please use your existing receipt link"
            );
        }

        String token = generateToken();

        Instant now = Instant.now();

        Instant expiresAt =
                now.plus(RECEIPT_VALIDITY);

        ReceiptAccessToken accessToken =
                new ReceiptAccessToken();

        accessToken.setBill(bill);

        accessToken.setTokenHash(
                hashToken(token)
        );

        accessToken.setCreatedAt(now);

        accessToken.setExpiresAt(expiresAt);

        tokenRepository.saveAndFlush(accessToken);

        return new ReceiptAccessResponse(
                token,
                bill.getBillNumber(),
                expiresAt
        );
    }

    // ==========================================
    // PUBLIC DIGITAL RECEIPT
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public DigitalReceiptResponse getReceipt(
            String token
    ) {

        if (token == null
                || !token.matches("[A-Za-z0-9_-]{43}")) {

            throw receiptNotFound();
        }

        ReceiptAccessToken accessToken =
                tokenRepository
                        .findByTokenHash(hashToken(token))
                        .orElseThrow(this::receiptNotFound);

        if (!Instant.now().isBefore(
                accessToken.getExpiresAt()
        )) {

            throw receiptNotFound();
        }

        Bill bill = accessToken.getBill();

        Payment payment = requireConfirmedPayment(bill);

        BillResponse response =
                billResponseMapper.mapBill(bill);

        if (response.orders().isEmpty()
                || response.orders().stream().anyMatch(
                order -> order.status()
                        != OrderStatus.COMPLETED
        )) {

            throw receiptNotFound();
        }

        List<DigitalReceiptResponse.ReceiptItem> items =
                response.orders()
                        .stream()
                        .flatMap(order -> order.items().stream())
                        .map(item ->
                                new DigitalReceiptResponse.ReceiptItem(

                                        item.productName(),

                                        item.sizeName(),

                                        item.quantity(),

                                        item.unitPrice(),

                                        item.totalPrice(),

                                        item.selectedCustomizations()
                                                .stream()
                                                .map(option ->
                                                        new DigitalReceiptResponse
                                                                .ReceiptCustomization(

                                                                option.groupName(),

                                                                option.optionName(),

                                                                option.additionalPrice()
                                                        )
                                                )
                                                .toList()
                                )
                        )
                        .toList();

        BigDecimal itemTotal = items.stream()
                .map(DigitalReceiptResponse.ReceiptItem::totalPrice)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        if (items.isEmpty()
                || itemTotal.compareTo(
                bill.getSubtotal()
        ) != 0) {

            throw receiptNotFound();
        }

        return new DigitalReceiptResponse(

                "Brew & Bloom",

                bill.getBillNumber(),

                response.tableNumber(),

                "PAID",

                payment.getPaymentMethod().name(),

                bill.getCurrency(),

                bill.getPaidAt(),

                items,

                bill.getSubtotal(),

                bill.getServiceCharge(),

                bill.getServiceChargeRate(),

                bill.getTotalAmount(),

                bill.getPaidAmount(),

                payment.getReceivedAmount(),

                payment.getChangeAmount()
        );
    }

    // ==========================================
    // PAYMENT VALIDATION
    // ==========================================

    private Payment requireConfirmedPayment(
            Bill bill
    ) {

        if (bill.getStatus() != BillStatus.PAID

                || bill.getTableSession().getStatus()
                != TableSessionStatus.CLOSED

                || bill.getPaidAt() == null

                || bill.getSubtotal() == null

                || bill.getServiceCharge() == null

                || bill.getTotalAmount() == null

                || bill.getPaidAmount() == null

                || bill.getSubtotal().signum() < 0

                || bill.getServiceCharge().signum() < 0

                || bill.getTotalAmount().signum() < 0

                || bill.getSubtotal()
                .add(bill.getServiceCharge())
                .compareTo(bill.getTotalAmount()) != 0

                || bill.getPaidAmount().compareTo(
                bill.getTotalAmount()
        ) != 0

                || !"LKR".equals(bill.getCurrency())) {

            throw receiptNotFound();
        }

        List<Payment> payments =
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

        if (payments.size() != 1) {

            throw receiptNotFound();
        }

        Payment payment = payments.getFirst();

        if (payment.getAmount() == null

                || payment.getPaymentMethod() == null

                || payment.getConfirmedAt() == null

                || payment.getAmount().compareTo(
                bill.getTotalAmount()
        ) != 0

                || !"LKR".equals(payment.getCurrency())) {

            throw receiptNotFound();
        }

        return payment;
    }

    // ==========================================
    // SECURE TOKEN GENERATION
    // ==========================================

    private String generateToken() {

        byte[] randomBytes = new byte[32];

        SECURE_RANDOM.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    private String hashToken(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(
                            StandardCharsets.UTF_8
                    )
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "Receipt token hashing unavailable",
                    exception
            );
        }
    }

    private ResourceNotFoundException receiptNotFound() {

        return new ResourceNotFoundException(
                "Receipt is invalid, unavailable or expired"
        );
    }
}
