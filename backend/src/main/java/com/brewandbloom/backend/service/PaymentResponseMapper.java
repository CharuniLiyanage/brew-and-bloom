package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.PaymentResponse;
import com.brewandbloom.backend.entity.Payment;
import com.brewandbloom.backend.entity.User;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
@Transactional(
        propagation = Propagation.MANDATORY,
        readOnly = true
)
public class PaymentResponseMapper {

    public PaymentResponse mapPayment(Payment payment) {

        User staff = payment.getConfirmedBy();

        String staffName = staff == null
                ? null
                : staff.getFirstName()
                + " "
                + staff.getLastName();

        return new PaymentResponse(

                payment.getId(),

                payment.getPaymentNumber(),

                payment.getRequestId(),

                payment.getBill().getId(),

                payment.getBill().getBillNumber(),

                payment.getPaymentMethod(),

                payment.getStatus(),

                payment.getAmount(),

                payment.getCurrency(),

                payment.getReceivedAmount(),

                payment.getChangeAmount(),

                payment.getTransactionReference(),

                staff == null ? null : staff.getId(),

                staffName,

                payment.getConfirmedAt(),

                payment.getFailureReason(),

                payment.getCreatedAt(),

                payment.getUpdatedAt()
        );
    }
}