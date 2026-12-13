package com.brewandbloom.backend.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class ServiceChargeCalculator {

    public static final BigDecimal CURRENT_RATE =
            new BigDecimal("5.00");

    public static final BigDecimal MAX_CHARGE =
            new BigDecimal("250.00");

    public static final BigDecimal ZERO_RATE =
            new BigDecimal("0.00");

    private ServiceChargeCalculator() {
    }

    public static BigDecimal calculate(
            BigDecimal subtotal,
            BigDecimal rate
    ) {

        if (subtotal == null
                || subtotal.signum() < 0) {

            throw new IllegalArgumentException(
                    "Invalid bill subtotal"
            );
        }

        if (rate == null
                || (
                rate.compareTo(ZERO_RATE) != 0
                        && rate.compareTo(CURRENT_RATE) != 0
        )) {

            throw new IllegalArgumentException(
                    "Invalid service charge rate"
            );
        }

        return subtotal
                .multiply(rate)
                .movePointLeft(2)
                .setScale(2, RoundingMode.HALF_UP)
                .min(MAX_CHARGE);
    }

    public static BigDecimal calculateCurrent(
            BigDecimal subtotal
    ) {

        return calculate(
                subtotal,
                CURRENT_RATE
        );
    }
}