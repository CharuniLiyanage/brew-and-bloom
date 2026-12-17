
package com.brewandbloom.backend.dto.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record DigitalReceiptResponse(

        String shopName,

        String billNumber,

        String tableNumber,

        String status,

        String paymentMethod,

        String currency,

        Instant paidAt,

        List<ReceiptItem> items,

        BigDecimal subtotal,

        BigDecimal serviceCharge,

        BigDecimal serviceChargeRate,

        BigDecimal totalAmount,

        BigDecimal paidAmount,

        BigDecimal receivedAmount,

        BigDecimal changeAmount

) {

    public record ReceiptItem(

            String productName,

            String sizeName,

            int quantity,

            BigDecimal unitPrice,

            BigDecimal totalPrice,

            List<ReceiptCustomization> customizations

    ) {
    }

    public record ReceiptCustomization(

            String groupName,

            String optionName,

            BigDecimal additionalPrice

    ) {
    }
}
