package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.BillResponse;
import com.brewandbloom.backend.dto.response.OrderResponse;

import com.brewandbloom.backend.entity.Bill;
import com.brewandbloom.backend.entity.CafeTable;
import com.brewandbloom.backend.entity.TableSession;

import com.brewandbloom.backend.enums.OrderStatus;
import com.brewandbloom.backend.repository.OrderRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Transactional(
        propagation = Propagation.MANDATORY,
        readOnly = true
)
public class BillResponseMapper {

    private final OrderRepository orderRepository;

    private final OrderResponseMapper orderResponseMapper;

    public BillResponse mapBill(Bill bill) {

        TableSession session = bill.getTableSession();

        CafeTable table = session.getTable();

        List<OrderResponse> orders =
                orderRepository
                        .findByTableSession_IdOrderByCreatedAtDesc(
                                session.getId()
                        )
                        .stream()
                        .filter(order ->
                                order.getStatus()
                                        != OrderStatus.CANCELLED
                        )
                        .map(orderResponseMapper::mapOrder)
                        .toList();

        long totalQuantity = orders.stream()
                .mapToLong(OrderResponse::totalQuantity)
                .sum();

        BigDecimal balanceDue = bill.getTotalAmount()
                .subtract(bill.getPaidAmount())
                .max(BigDecimal.ZERO);

        return new BillResponse(

                bill.getId(),

                bill.getBillNumber(),

                session.getId(),

                session.getSessionNumber(),

                table.getId(),

                table.getTableNumber(),

                session.getStatus(),

                bill.getStatus(),

                orders,

                orders.size(),

                totalQuantity,

                bill.getSubtotal(),

                bill.getServiceCharge(),

                bill.getServiceChargeRate(),

                bill.getTotalAmount(),

                bill.getPaidAmount(),

                balanceDue,

                bill.getCurrency(),

                bill.getCreatedAt(),

                bill.getUpdatedAt(),

                bill.getPaidAt(),

                bill.getCancelledAt()
        );
    }
}