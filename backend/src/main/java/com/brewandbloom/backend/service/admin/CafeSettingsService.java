package com.brewandbloom.backend.service.admin;

import com.brewandbloom.backend.dto.response.UserResponse;
import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.repository.AdminAccountRepository;
import com.brewandbloom.backend.repository.UserRepository;
import com.brewandbloom.backend.util.ServiceChargeCalculator;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CafeSettingsService {

    private final JdbcTemplate jdbc;
    private final UserRepository users;
    private final AdminAccountRepository accounts;

    public record Billing(
            boolean serviceChargeEnabled,
            BigDecimal rateWhenEnabled,
            BigDecimal effectiveRate,
            BigDecimal maximumCharge,
            String currency,
            UUID updatedBy,
            Instant updatedAt
    ) {}

    public record BillingInput(@NotNull Boolean serviceChargeEnabled) {}

    public record ProfileInput(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @Size(max = 20) String phoneNumber
    ) {}

    private Billing currentBilling() {
        var rows = jdbc.query("""
                SELECT service_charge_enabled, updated_by, updated_at
                FROM public.cafe_billing_settings
                WHERE id = 1
                """, (rs, n) -> mapBilling(rs));
        if (rows.isEmpty()) {
            throw new BusinessRuleException("Billing settings are missing. Contact an administrator.");
        }
        return rows.getFirst();
    }

    // Used only inside server-side bill creation; no customer can choose the rate.
    public BigDecimal currentRate() {
        return currentBilling().effectiveRate();
    }

    public Billing billingForAdmin() {
        requireAdmin();
        return currentBilling();
    }

    @Transactional
    public Billing updateBilling(BillingInput input) {
        User admin = requireAdmin();
        int updated = jdbc.update("""
                UPDATE public.cafe_billing_settings
                SET service_charge_enabled = ?, updated_by = ?, updated_at = NOW()
                WHERE id = 1
                """, input.serviceChargeEnabled(), admin.getId());
        if (updated != 1) {
            throw new BusinessRuleException("Billing settings are missing. Apply the billing settings migration.");
        }
        return currentBilling();
    }

    public UserResponse profile() {
        return view(requireAdmin());
    }

    @Transactional
    public UserResponse updateProfile(ProfileInput input) {
        User admin = requireAdmin();
        User locked = accounts.findForUpdate(admin.getId())
                .filter(User::isActive)
                .filter(user -> user.getRole() == Role.ADMIN)
                .orElseThrow(() -> new AccessDeniedException("Admin access required."));

        locked.setFirstName(input.firstName().trim());
        locked.setLastName(input.lastName().trim());
        locked.setPhoneNumber(phone(input.phoneNumber()));
        // Sign-in email, role, active status and password are never editable here.
        return view(users.saveAndFlush(locked));
    }

    private Billing mapBilling(ResultSet rs) throws SQLException {
        boolean enabled = rs.getBoolean("service_charge_enabled");
        return new Billing(enabled,
                ServiceChargeCalculator.CURRENT_RATE,
                CafeBillingPolicy.rate(enabled),
                ServiceChargeCalculator.MAX_CHARGE, "LKR",
                rs.getObject("updated_by", UUID.class),
                rs.getTimestamp("updated_at").toInstant());
    }

    private String phone(String input) {
        if (input == null || input.isBlank()) return null;
        String number = input.trim();
        if (!number.matches("^\\+?[0-9 ()-]{7,20}$")
                || number.chars().filter(c -> c >= '0' && c <= '9').count() < 7) {
            throw new BusinessRuleException("Enter a valid phone number.");
        }
        return number;
    }

    private User requireAdmin() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AccessDeniedException("Authentication required.");
        }
        return users.findByEmailIgnoreCase(auth.getName())
                .filter(User::isActive)
                .filter(u -> u.getRole() == Role.ADMIN)
                .orElseThrow(() -> new AccessDeniedException("Admin access required."));
    }

    private UserResponse view(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .profileImageUrl(user.getProfileImageUrl())
                .role(user.getRole())
                .active(user.isActive())
                .emailVerified(user.isEmailVerified())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
