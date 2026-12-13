package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.ConfirmPaymentRequest;
import com.brewandbloom.backend.dto.response.PaymentConfirmationResponse;
import com.brewandbloom.backend.dto.response.PaymentResponse;

import java.util.List;
import java.util.UUID;

public interface StaffPaymentService {

    PaymentConfirmationResponse confirmPayment(
            UUID billId,
            ConfirmPaymentRequest request
    );

    List<PaymentResponse> getPayments(
            UUID billId
    );
}