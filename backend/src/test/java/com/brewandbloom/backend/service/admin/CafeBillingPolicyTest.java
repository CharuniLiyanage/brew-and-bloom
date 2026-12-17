package com.brewandbloom.backend.service.admin;

import com.brewandbloom.backend.util.ServiceChargeCalculator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CafeBillingPolicyTest {

    private static BigDecimal amount(String value) { return new BigDecimal(value); }

    @Test
    void enabledUsesOriginalRateAndCap() {
        assertEquals(amount("5.00"), CafeBillingPolicy.rate(true));
        assertEquals(amount("125.00"), ServiceChargeCalculator.calculate(amount("2500.00"), CafeBillingPolicy.rate(true)));
        assertEquals(amount("250.00"), ServiceChargeCalculator.calculate(amount("10000.00"), CafeBillingPolicy.rate(true)));
    }

    @Test
    void disabledUsesZeroRate() {
        assertEquals(amount("0.00"), CafeBillingPolicy.rate(false));
        assertEquals(amount("0.00"), ServiceChargeCalculator.calculate(amount("10000.00"), CafeBillingPolicy.rate(false)));
    }

    @Test
    void historicalBillsStillValidateUsingTheirOwnStoredRate() {
        var originalRate = CafeBillingPolicy.rate(true);
        assertEquals(amount("0.00"), CafeBillingPolicy.rate(false));
        assertEquals(amount("125.00"), ServiceChargeCalculator.calculate(amount("2500.00"), originalRate));
    }
}
