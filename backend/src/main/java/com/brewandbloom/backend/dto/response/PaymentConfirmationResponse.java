package com.brewandbloom.backend.dto.response;

public record PaymentConfirmationResponse(

        PaymentResponse payment,

        BillResponse bill,

        boolean sessionClosed

) {
}