package com.brewandbloom.backend.service.impl;

import com.brewandbloom.backend.dto.response.BillResponse;

import com.brewandbloom.backend.entity.Bill;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.Order;
import com.brewandbloom.backend.entity.TableDevice;
import com.brewandbloom.backend.entity.TableSession;

import com.brewandbloom.backend.enums.BillStatus;
import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.enums.TableDeviceStatus;
import com.brewandbloom.backend.enums.TableOperationalStatus;
import com.brewandbloom.backend.enums.TableSessionStatus;

import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;

import com.brewandbloom.backend.repository.BillRepository;
import com.brewandbloom.backend.repository.CafeTableRepository;
import com.brewandbloom.backend.repository.CartRepository;
import com.brewandbloom.backend.repository.CartItemRepository;
import com.brewandbloom.backend.repository.OrderRepository;
import com.brewandbloom.backend.repository.TableDeviceRepository;
import com.brewandbloom.backend.repository.TableSessionRepository;

import com.brewandbloom.backend.security.DevicePrincipal;

import com.brewandbloom.backend.service.BillResponseMapper;
import com.brewandbloom.backend.service.KioskBillService;
import com.brewandbloom.backend.service.StaffBillService;
import com.brewandbloom.backend.service.admin.CafeSettingsService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.BadCredentialsException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.brewandbloom.backend.util.ServiceChargeCalculator;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class BillServiceImpl
        implements KioskBillService, StaffBillService {

    private final CafeTableRepository tableRepository;

    private final TableDeviceRepository deviceRepository;

    private final TableSessionRepository sessionRepository;

    private final CartRepository cartRepository;

    private final CartItemRepository cartItemRepository;

    private final OrderRepository orderRepository;

    private final BillRepository billRepository;

    private final BillResponseMapper billResponseMapper;
    private final CafeSettingsService cafeSettings;

    private static final ZoneId CAFE_ZONE =
            ZoneId.of("Asia/Colombo");

    private static final EnumSet<TableSessionStatus>
            OPEN_STATUSES = EnumSet.of(
            TableSessionStatus.ACTIVE,
            TableSessionStatus.BILL_REQUESTED
    );

    private static final BigDecimal MAX_AMOUNT =
            new BigDecimal("99999999999999999.99");

    // ==========================================
    // KIOSK: REQUEST BILL
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public BillResponse requestBill(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session = lockSession(
                principal,
                sessionId
        );

        // Return the existing bill for duplicate requests.

        Optional<Bill> existingBill =
                billRepository.findByTableSession_Id(
                        session.getId()
                );

        if (existingBill.isPresent()) {

            Bill bill = existingBill.get();

            if (bill.getStatus() != BillStatus.UNPAID
                    || session.getStatus()
                    != TableSessionStatus.BILL_REQUESTED) {

                throw new BusinessRuleException(
                        "This session already has a bill "
                                + "that cannot be requested again"
                );
            }

            return billResponseMapper.mapBill(bill);
        }

        // Only active sessions can request a new bill.

        if (session.getStatus()
                != TableSessionStatus.ACTIVE) {

            throw new BusinessRuleException(
                    "Only active sessions can request a bill"
            );
        }

        // Prevent billing with unsubmitted cart items.

        validateEmptyCart(session.getId());

        // Lock all orders belonging to this session.

        List<Order> orders =
                orderRepository
                        .findAllBySessionIdForUpdate(
                                session.getId()
                        );

        // Exclude cancelled orders.

        List<Order> billableOrders = orders.stream()
                .filter(order ->
                        order.getStatus()
                                != OrderStatus.CANCELLED
                )
                .toList();

        validateBillableOrders(billableOrders);

        // Calculate from historical order prices.

        BigDecimal subtotal = billableOrders.stream()
                .map(Order::getSubtotal)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        BigDecimal totalAmount = billableOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add
                );

        validateBillAmounts(
                subtotal,
                totalAmount
        );

        // Create one bill for the session.

        Bill bill = new Bill();

        bill.setBillNumber(generateBillNumber());

        bill.setTableSession(session);

        bill.setStatus(BillStatus.UNPAID);

        bill.setSubtotal(subtotal);

        // Capture the current setting once; existing bills keep their stored rate.
        BigDecimal serviceChargeRate = cafeSettings.currentRate();
        BigDecimal serviceCharge =
                ServiceChargeCalculator.calculate(
                        subtotal,
                        serviceChargeRate
                );

        BigDecimal finalTotal =
                totalAmount.add(serviceCharge);

        if (finalTotal.compareTo(MAX_AMOUNT) > 0) {

            throw new BusinessRuleException(
                    "Final bill amount exceeds the allowed limit"
            );
        }

        bill.setServiceCharge(serviceCharge);

        bill.setServiceChargeRate(serviceChargeRate);

        bill.setTotalAmount(finalTotal);

        bill.setPaidAmount(BigDecimal.ZERO);

        bill.setCurrency("LKR");

        Bill savedBill =
                billRepository.saveAndFlush(bill);

        // Prevent new orders and cart modifications.

        session.setStatus(
                TableSessionStatus.BILL_REQUESTED
        );

        sessionRepository.saveAndFlush(session);

        return billResponseMapper.mapBill(savedBill);
    }

    // ==========================================
    // KIOSK: GET CURRENT BILL
    // ==========================================

    @Override
    @PreAuthorize("hasRole('TABLE_DEVICE')")
    public BillResponse getCurrentBill(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        TableSession session = lockSession(
                principal,
                sessionId
        );

        Bill bill = billRepository
                .findByTableSession_Id(session.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No bill has been requested"
                        )
                );

        return billResponseMapper.mapBill(bill);
    }

    // ==========================================
    // STAFF: GET ALL BILLS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize(
            "hasAnyRole('ADMIN', 'CASHIER', 'BARISTA', 'WAITER')"
    )
    public List<BillResponse> getBills(
            BillStatus status
    ) {

        List<Bill> bills;

        if (status == null) {

            bills = billRepository
                    .findAllByOrderByCreatedAtDesc();

        } else {

            bills = billRepository
                    .findByStatusOrderByCreatedAtDesc(
                            status
                    );
        }

        return bills.stream()
                .map(billResponseMapper::mapBill)
                .toList();
    }

    // ==========================================
    // STAFF: GET BILL DETAILS
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    @PreAuthorize(
            "hasAnyRole('ADMIN', 'CASHIER', 'BARISTA', 'WAITER')"
    )
    public BillResponse getBill(
            UUID billId
    ) {

        Bill bill = billRepository
                .findById(billId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bill not found"
                        )
                );

        return billResponseMapper.mapBill(bill);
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

                    long itemCount =
                            cartItemRepository
                                    .countByCart_Id(
                                            cart.getId()
                                    );

                    if (itemCount > 0) {

                        throw new BusinessRuleException(
                                "Your cart contains items. "
                                        + "Please place your order "
                                        + "or clear the cart "
                                        + "before requesting the bill"
                        );
                    }
                });
    }

    // ==========================================
    // ORDER VALIDATION
    // ==========================================

    private void validateBillableOrders(
            List<Order> orders
    ) {

        if (orders.isEmpty()) {

            throw new BusinessRuleException(
                    "There are no orders to bill"
            );
        }

        for (Order order : orders) {

            if (order.getStatus()
                    != OrderStatus.SERVED) {

                throw new BusinessRuleException(
                        "Please wait until all orders "
                                + "have been served "
                                + "before requesting the bill"
                );
            }

            if (!"LKR".equals(order.getCurrency())) {

                throw new BusinessRuleException(
                        "Invalid order currency"
                );
            }

            validateBillAmounts(
                    order.getSubtotal(),
                    order.getTotalAmount()
            );
        }
    }

    // ==========================================
    // AMOUNT VALIDATION
    // ==========================================

    private void validateBillAmounts(
            BigDecimal subtotal,
            BigDecimal totalAmount
    ) {

        if (subtotal == null
                || totalAmount == null
                || subtotal.signum() < 0
                || totalAmount.signum() < 0
                || subtotal.compareTo(MAX_AMOUNT) > 0
                || totalAmount.compareTo(MAX_AMOUNT) > 0) {

            throw new BusinessRuleException(
                    "Invalid bill amount"
            );
        }

        // No taxes, discounts or additional charges.

        if (subtotal.compareTo(totalAmount) != 0) {

            throw new BusinessRuleException(
                    "Bill subtotal and total do not match"
            );
        }
    }

    // ==========================================
    // SESSION SECURITY
    //
    // Table -> Device -> Session -> Cart -> Orders
    // ==========================================

    private TableSession lockSession(
            DevicePrincipal principal,
            UUID sessionId
    ) {

        if (principal == null) {

            throw new BadCredentialsException(
                    "Device authentication required"
            );
        }

        CafeTable table = tableRepository
                .findByIdForUpdate(
                        principal.tableId()
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Table not found"
                        )
                );

        TableDevice device = deviceRepository
                .findByIdForUpdate(
                        principal.deviceId()
                )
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

        if (!table.isActive()
                || table.getOperationalStatus()
                != TableOperationalStatus.OPERATIONAL) {

            throw new BusinessRuleException(
                    "This table is currently unavailable"
            );
        }

        TableSession session = sessionRepository
                .findOpenSessionForUpdate(
                        table.getId(),
                        OPEN_STATUSES
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "No open table session found"
                        )
                );

        if (!session.getId().equals(sessionId)
                || !session.getDevice().getId()
                .equals(device.getId())) {

            throw new ResourceNotFoundException(
                    "Session not found"
            );
        }

        return session;
    }

    // ==========================================
    // BILL NUMBER GENERATION
    // ==========================================

    private String generateBillNumber() {

        String date = LocalDate.now(CAFE_ZONE)
                .format(
                        DateTimeFormatter.BASIC_ISO_DATE
                );

        return "BILL-" + date + "-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);
    }
}
