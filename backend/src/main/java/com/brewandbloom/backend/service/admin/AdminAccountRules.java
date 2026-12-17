package com.brewandbloom.backend.service.admin;

import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.BusinessRuleException;

import java.nio.charset.StandardCharsets;
import java.util.Set;

public final class AdminAccountRules {

    public static final Set<Role> STAFF_ROLES =
            Set.of(Role.CASHIER, Role.BARISTA, Role.WAITER);

    private AdminAccountRules() {}

    public static Role staffRole(Role role) {
        if (role == null || !STAFF_ROLES.contains(role)) {
            throw new BusinessRuleException("Select Cashier, Barista or Waiter.");
        }
        return role;
    }

    public static void validatePassword(String password) {
        if (password == null || password.isBlank() || password.length() < 12
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new BusinessRuleException("Password must have at least 12 characters and no more than 72 UTF-8 bytes.");
        }
    }

    public static void validatePage(int page, int size) {
        if (page < 0 || size < 1 || size > 100 || (long) page * size > Integer.MAX_VALUE) {
            throw new BusinessRuleException("Invalid page number or page size.");
        }
    }
}
