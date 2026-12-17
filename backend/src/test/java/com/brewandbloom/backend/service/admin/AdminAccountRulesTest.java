package com.brewandbloom.backend.service.admin;

import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.BusinessRuleException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AdminAccountRulesTest {
    @Test
    void onlyOperationalStaffRolesCanBeAssigned() {
        assertEquals(Role.CASHIER, AdminAccountRules.staffRole(Role.CASHIER));
        assertEquals(Role.BARISTA, AdminAccountRules.staffRole(Role.BARISTA));
        assertEquals(Role.WAITER, AdminAccountRules.staffRole(Role.WAITER));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.staffRole(Role.ADMIN));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.staffRole(Role.CUSTOMER));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.staffRole(null));
    }

    @Test
    void passwordLengthAndBcryptByteLimit() {
        assertDoesNotThrow(() -> AdminAccountRules.validatePassword("C0ffee-Example!"));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.validatePassword("short"));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.validatePassword(" ".repeat(12)));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.validatePassword("😀".repeat(19)));
        assertDoesNotThrow(() -> AdminAccountRules.validatePassword("a".repeat(72)));
    }

    @Test
    void validPagination() {
        assertDoesNotThrow(() -> AdminAccountRules.validatePage(0, 20));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.validatePage(-1, 20));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.validatePage(0, 101));
        assertThrows(BusinessRuleException.class, () -> AdminAccountRules.validatePage(0, 0));
    }
}
