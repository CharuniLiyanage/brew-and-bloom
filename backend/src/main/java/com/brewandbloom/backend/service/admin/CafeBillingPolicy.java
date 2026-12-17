package com.brewandbloom.backend.service.admin;

import com.brewandbloom.backend.util.ServiceChargeCalculator;

import java.math.BigDecimal;

/** Preserve the existing two allowed rates and the existing maximum charge. */
public final class CafeBillingPolicy {

    private CafeBillingPolicy() {}

    public static BigDecimal rate(boolean enabled) {
        return enabled
                ? ServiceChargeCalculator.CURRENT_RATE
                : ServiceChargeCalculator.ZERO_RATE;
    }
}
