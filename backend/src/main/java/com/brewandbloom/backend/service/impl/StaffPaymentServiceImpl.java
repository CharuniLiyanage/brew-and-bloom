package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.request.ConfirmPaymentRequest;
import com.brewandbloom.backend.dto.response.PaymentConfirmationResponse;
import com.brewandbloom.backend.dto.response.PaymentResponse;

import com.brewandbloom.backend.entity.Bill;
import com.brewandbloom.backend.entity.Order;
import com.brewandbloom.backend.entity.Payment;
import com.brewandbloom.backend.entity.TableSession;
import com.brewandbloom.backend.entity.User;

import com.brewandbloom.backend.enums.BillStatus;
import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.enums.PaymentMethod;
import com.brewandbloom.backend.enums.PaymentStatus;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.BillRepository;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.CartRepository;
import com.brewandbloom.backend.repository.CartItemRepository;
import com.brewandbloom.backend.repository.OrderRepository;
import com.brewandbloom.backend.repository.PaymentRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;
import com.brewandbloom.backend.repository.UserRepository;

import com.brewandbloom.backend.service.BillResponseMapper;
import com.brewandbloom.backend.service.PaymentResponseMapper;
import com.brewandbloom.backend.service.StaffPaymentService;
import com.brewandbloom.backend.service.ReservationLifecycleService;

import com.brewandbloom.backend.service.loyalty.LoyaltyService;
import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.brewandbloom.backend.util.ServiceChargeCalculator;

import java.math.BigDecimal;
import java.math.RoundingMode;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
@PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
public class StaffPaymentServiceImpl
        implements StaffPaymentService {

    private final PaymentRepository paymentRepository;

    private final BillRepository billRepository;

    private final OrderRepository orderRepository;

    private final TableSessionRepository sessionRepository;

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final CartRepository cartRepository;

    private final CartItemRepository cartItemRepository;

    private final UserRepository userRepository;

    private final PaymentResponseMapper paymentResponseMapper;

    private final BillResponseMapper billResponseMapper;

    private final ReservationLifecycleService reservationLifecycleService;
    private final LoyaltyService loyaltyService;

    private static final ZoneId CAFE_ZONE =
            ZoneId.of("Asia/Colombo");

    private static final BigDecimal MAX_AMOUNT =
            new BigDecimal("99999999999999999.99");

    private static final BigDecimal ZERO =
            new BigDecimal("0.00");

    // ==========================================
    // CONFIRM PAYMENT
    // ==========================================

    @Override
    public PaymentConfirmationResponse confirmPayment(
            UUID billId,
            ConfirmPaymentRequest request
    ) {

        User staff = getAuthenticatedStaff();

        if (request == null
                || request.requestId() == null
                || request.paymentMethod() == null) {

            throw new BusinessRuleException(
                    "Invalid payment request"
            );
        }

        BigDecimal expectedAmount = validateMoney(
                request.expectedAmount(),
                "Expected amount"
        );

        String reference = normalizeReference(
                request.transactionReference()
        );

        // Lock table, device and session first.

        TableSession session = lockBillSession(billId);

        // Ensure no unsubmitted items remain.

        validateEmptyCart(session.getId());

        // Maintain the common locking order.

        List<Order> orders =
                orderRepository.findAllBySessionIdForUpdate(
                        session.getId()
                );

        Bill bill = billRepository
                .findByIdForUpdate(billId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bill not found"
                        )
                );

        if (!bill.getTableSession().getId()
                .equals(session.getId())) {

            throw new BusinessRuleException(
                    "Bill session ownership mismatch"
            );
        }

        BigDecimal total = validateMoney(
                bill.getTotalAmount(),
                "Bill amount"
        );

        if (expectedAmount.compareTo(total) != 0) {

            throw new BusinessRuleException(
                    "Bill amount has changed. "
                            + "Please refresh the bill"
            );
        }

        if (!"LKR".equals(bill.getCurrency())) {

            throw new BusinessRuleException(
                    "Invalid bill currency"
            );
        }

        PaymentAmounts amounts = calculatePaymentAmounts(
                request,
                total,
                reference
        );

        // Idempotent retry: return the original payment
        // even when the session is already closed.

        Optional<Payment> existingPayment =
                paymentRepository
                        .findByBill_IdAndRequestId(
                                billId,
                                request.requestId()
                        );

        if (existingPayment.isPresent()) {

            Payment payment = existingPayment.get();

            validateExistingPayment(
                    payment,
                    request,
                    total,
                    amounts,
                    reference
            );

            if (bill.getStatus() != BillStatus.PAID
                    || session.getStatus()
                    != TableSessionStatus.CLOSED) {

                throw new BusinessRuleException(
                        "Existing payment state is inconsistent"
                );
            }

            return buildConfirmation(payment, bill);
        }

        // Prevent a second successful payment.

        if (bill.getStatus() != BillStatus.UNPAID) {

            throw new BusinessRuleException(
                    "This bill is no longer unpaid"
            );
        }

        if (session.getStatus()
                != TableSessionStatus.BILL_REQUESTED) {

            throw new BusinessRuleException(
                    "This session is not awaiting payment"
            );
        }

        if (bill.getPaidAmount() == null
                || bill.getPaidAmount().signum() != 0) {

            throw new BusinessRuleException(
                    "Partial payments are not supported"
            );
        }

        if (paymentRepository.existsByBill_IdAndStatus(
                billId,
                PaymentStatus.CONFIRMED
        )) {

            throw new BusinessRuleException(
                    "A confirmed payment already exists"
            );
        }

        BigDecimal savedServiceCharge = validateMoney(
                bill.getServiceCharge(),
                "Service charge"
        );

        BigDecimal expectedServiceCharge =
                ServiceChargeCalculator.calculate(
                        bill.getSubtotal(),
                        bill.getServiceChargeRate()
                );

        if (!sameMoney(
                savedServiceCharge,
                expectedServiceCharge
        ) || !sameMoney(
                bill.getSubtotal().add(savedServiceCharge),
                bill.getTotalAmount()
        )) {

            throw new BusinessRuleException(
                    "Bill service charge is inconsistent"
            );
        }

        List<Order> billableOrders = orders.stream()
                .filter(order ->
                        order.getStatus()
                                != OrderStatus.CANCELLED
                )
                .toList();

        validateOrders(
                billableOrders,
                bill
        );

        Instant now = Instant.now();

        // ======================================
        // CREATE CONFIRMED PAYMENT
        // ======================================

        Payment payment = new Payment();

        payment.setPaymentNumber(
                generatePaymentNumber()
        );

        payment.setRequestId(
                request.requestId()
        );

        payment.setBill(bill);

        payment.setPaymentMethod(
                request.paymentMethod()
        );

        payment.setStatus(
                PaymentStatus.CONFIRMED
        );

        payment.setAmount(total);

        payment.setCurrency("LKR");

        payment.setReceivedAmount(
                amounts.receivedAmount()
        );

        payment.setChangeAmount(
                amounts.changeAmount()
        );

        payment.setTransactionReference(reference);

        payment.setConfirmedBy(staff);

        payment.setConfirmedAt(now);

        Payment savedPayment =
                paymentRepository.saveAndFlush(payment);

        // ======================================
        // MARK BILL AS PAID
        // ======================================

        bill.setPaidAmount(total);

        bill.setStatus(BillStatus.PAID);

        bill.setPaidAt(now);

        billRepository.saveAndFlush(bill);
        loyaltyService.earnForPaidBill(bill);

        // ======================================
        // COMPLETE ALL BILLABLE ORDERS
        // ======================================

        for (Order order : billableOrders) {

            order.setStatus(OrderStatus.COMPLETED);

            order.setCompletedAt(now);
        }

        orderRepository.saveAllAndFlush(
                billableOrders
        );

        // ======================================
        // CLOSE TABLE SESSION
        // ======================================

        session.setStatus(
                TableSessionStatus.CLOSED
        );

        session.setEndedAt(now);

        sessionRepository.saveAndFlush(session);

        // Complete linked reservation in the same transaction.

        reservationLifecycleService.completeReservation(
                session,
                now
        );

        return buildConfirmation(
                savedPayment,
                bill
        );
    }

    // ==========================================
    // GET PAYMENT HISTORY
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public List<PaymentResponse> getPayments(
            UUID billId
    ) {

        getAuthenticatedStaff();

        if (!billRepository.existsById(billId)) {

            throw new ResourceNotFoundException(
                    "Bill not found"
            );
        }

        return paymentRepository
                .findByBill_IdOrderByCreatedAtDesc(
                        billId
                )
                .stream()
                .map(paymentResponseMapper::mapPayment)
                .toList();
    }

    // ==========================================
    // PAYMENT CALCULATION
    // ==========================================

    private PaymentAmounts calculatePaymentAmounts(
            ConfirmPaymentRequest request,
            BigDecimal total,
            String reference
    ) {

        if (request.paymentMethod()
                == PaymentMethod.CASH) {

            if (reference != null) {

                throw new BusinessRuleException(
                        "Cash payments do not require "
                                + "a transaction reference"
                );
            }

            BigDecimal received = validateMoney(
                    request.receivedAmount(),
                    "Cash received"
            );

            if (received.compareTo(total) < 0) {

                throw new BusinessRuleException(
                        "Insufficient cash received"
                );
            }

            return new PaymentAmounts(
                    received,
                    received.subtract(total)
            );
        }

        if (request.paymentMethod()
                == PaymentMethod.CARD) {

            if (request.receivedAmount() != null) {

                throw new BusinessRuleException(
                        "Cash received is not applicable "
                                + "to card payments"
                );
            }

            if (total.signum() == 0) {

                throw new BusinessRuleException(
                        "Use cash settlement for "
                                + "a zero-value bill"
                );
            }

            if (reference == null) {

                throw new BusinessRuleException(
                        "Card terminal transaction "
                                + "reference is required"
                );
            }

            return new PaymentAmounts(
                    null,
                    ZERO
            );
        }

        throw new BusinessRuleException(
                "Unsupported payment method"
        );
    }

    // ==========================================
    // MONEY VALIDATION
    // ==========================================

    private BigDecimal validateMoney(
            BigDecimal amount,
            String field
    ) {

        if (amount == null
                || amount.signum() < 0
                || amount.compareTo(MAX_AMOUNT) > 0) {

            throw new BusinessRuleException(
                    field + " is invalid"
            );
        }

        try {

            return amount.setScale(
                    2,
                    RoundingMode.UNNECESSARY
            );

        } catch (ArithmeticException exception) {

            throw new BusinessRuleException(
                    field
                            + " must have at most "
                            + "two decimal places"
            );
        }
    }

    // ==========================================
    // REFERENCE VALIDATION
    // ==========================================

    private String normalizeReference(
            String reference
    ) {

        if (reference == null
                || reference.isBlank()) {

            return null;
        }

        String normalized = reference.strip();

        if (normalized.length() > 100) {

            throw new BusinessRuleException(
                    "Transaction reference is too long"
            );
        }

        return normalized;
    }

    // ==========================================
    // DUPLICATE REQUEST VALIDATION
    // ==========================================

    private void validateExistingPayment(
            Payment payment,
            ConfirmPaymentRequest request,
            BigDecimal total,
            PaymentAmounts amounts,
            String reference
    ) {

        boolean matches =
                payment.getStatus()
                        == PaymentStatus.CONFIRMED

                        && payment.getPaymentMethod()
                        == request.paymentMethod()

                        && sameMoney(
                        payment.getAmount(),
                        total
                )

                        && sameMoney(
                        payment.getReceivedAmount(),
                        amounts.receivedAmount()
                )

                        && sameMoney(
                        payment.getChangeAmount(),
                        amounts.changeAmount()
                )

                        && Objects.equals(
                        payment.getTransactionReference(),
                        reference
                );

        if (!matches) {

            throw new BusinessRuleException(
                    "This payment request ID "
                            + "has already been used"
            );
        }
    }

    private boolean sameMoney(
            BigDecimal first,
            BigDecimal second
    ) {

        if (first == null || second == null) {

            return first == null && second == null;
        }

        return first.compareTo(second) == 0;
    }

    // ==========================================
    // ORDER VALIDATION
    // ==========================================

    private void validateOrders(
            List<Order> orders,
            Bill bill
    ) {

        if (orders.isEmpty()) {

            throw new BusinessRuleException(
                    "No billable orders found"
            );
        }

        BigDecimal subtotal = ZERO;

        BigDecimal total = ZERO;

        for (Order order : orders) {

            if (order.getStatus()
                    != OrderStatus.SERVED) {

                throw new BusinessRuleException(
                        "All orders must be served "
                                + "before payment"
                );
            }

            if (!"LKR".equals(order.getCurrency())) {

                throw new BusinessRuleException(
                        "Invalid order currency"
                );
            }

            BigDecimal orderSubtotal =
                    validateMoney(
                            order.getSubtotal(),
                            "Order subtotal"
                    );

            BigDecimal orderTotal =
                    validateMoney(
                            order.getTotalAmount(),
                            "Order total"
                    );

            if (orderSubtotal.compareTo(orderTotal) != 0) {

                throw new BusinessRuleException(
                        "Order amounts do not match"
                );
            }

            subtotal = subtotal.add(orderSubtotal);

            total = total.add(orderTotal);
        }

        if (!sameMoney(subtotal, bill.getSubtotal())
                || !sameMoney(total, bill.getSubtotal())) {

            throw new BusinessRuleException(
                    "Bill and order amounts do not match"
            );
        }
    }

    // ==========================================
    // CART VALIDATION
    // ==========================================

    private void validateEmptyCart(
            UUID sessionId
    ) {

        cartRepository
                .findBySessionIdForUpdate(sessionId)
                .ifPresent(cart -> {

                    if (cartItemRepository.countByCart_Id(
                            cart.getId()
                    ) > 0) {

                        throw new BusinessRuleException(
                                "Unsubmitted cart items remain"
                        );
                    }
                });
    }

    // ==========================================
    // AUTHENTICATED STAFF
    // ==========================================

    private User getAuthenticatedStaff() {

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new AccessDeniedException(
                    "Staff authentication required"
            );
        }

        User staff = userRepository
                .findByEmailIgnoreCase(
                        authentication.getName()
                )
                .orElseThrow(() ->
                        new AccessDeniedException(
                                "Staff account not found"
                        )
                );

        if (!staff.isActive()
                || (staff.getRole() != Role.ADMIN
                && staff.getRole() != Role.CASHIER)) {

            throw new AccessDeniedException(
                    "Payment permission denied"
            );
        }

        return staff;
    }

    // ==========================================
    // TRANSACTION LOCKING
    //
    // Table -> Device -> Session
    // -> Cart -> Orders -> Bill -> Payment
    // ==========================================

    private TableSession lockBillSession(
            UUID billId
    ) {

        List<UUID> sessionIds =
                billRepository.findSessionIdsByBillId(
                        billId
                );

        if (sessionIds.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Bill not found"
            );
        }

        UUID sessionId = sessionIds.getFirst();

        List<UUID> tableIds =
                sessionRepository.findTableIdsBySessionId(
                        sessionId
                );

        List<UUID> deviceIds =
                sessionRepository.findDeviceIdsBySessionId(
                        sessionId
                );

        if (tableIds.isEmpty()
                || deviceIds.isEmpty()) {

            throw new ResourceNotFoundException(
                    "Bill session not found"
            );
        }

        UUID tableId = tableIds.getFirst();

        UUID deviceId = deviceIds.getFirst();

        tableRepository
                .findByIdForUpdate(tableId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        deviceRepository
                .findByIdForUpdate(deviceId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table device not found"
                        )
                );

        TableSession session = sessionRepository
                .findByIdForUpdate(sessionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table session not found"
                        )
                );

        if (!session.getTable().getId().equals(tableId)
                || !session.getDevice().getId()
                .equals(deviceId)) {

            throw new BusinessRuleException(
                    "Session ownership mismatch"
            );
        }

        return session;
    }

    // ==========================================
    // RESPONSE
    // ==========================================

    private PaymentConfirmationResponse buildConfirmation(
            Payment payment,
            Bill bill
    ) {

        return new PaymentConfirmationResponse(

                paymentResponseMapper.mapPayment(payment),

                billResponseMapper.mapBill(bill),

                bill.getTableSession().getStatus()
                        == TableSessionStatus.CLOSED
        );
    }

    // ==========================================
    // PAYMENT NUMBER GENERATION
    // ==========================================

    private String generatePaymentNumber() {

        String date = LocalDate.now(CAFE_ZONE)
                .format(
                        DateTimeFormatter.BASIC_ISO_DATE
                );

        return "PAY-" + date + "-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);
    }

    private record PaymentAmounts(

            BigDecimal receivedAmount,

            BigDecimal changeAmount

    ) {
    }
}