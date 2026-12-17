package com.brewandbloom.backend.service.admin;

import com.brewandbloom.backend.entity.User;
import com.brewandbloom.backend.enums.AuthProvider;
import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.exception.BusinessRuleException;
import com.brewandbloom.backend.exception.ResourceNotFoundException;
import com.brewandbloom.backend.repository.AdminAccountRepository;
import com.brewandbloom.backend.repository.UserRepository;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminAccountService {

    private static final Set<Role> CUSTOMER_ROLES = Set.of(Role.CUSTOMER);

    private final AdminAccountRepository accounts;
    private final UserRepository users;
    private final PasswordEncoder encoder;

    public record Account(
            UUID id, String firstName, String lastName, String email,
            String phoneNumber, String profileImageUrl, Role role,
            AuthProvider authProvider, boolean active, boolean emailVerified,
            Instant createdAt, Instant updatedAt
    ) {}

    public record AccountPage(
            List<Account> items, long totalElements, int totalPages, int page, int size,
            long totalAccounts, long activeAccounts, long inactiveAccounts
    ) {}

    public record CreateStaff(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @NotBlank @Email @Size(max = 255) String email,
            @Size(max = 20) String phoneNumber,
            @NotNull Role role,
            @NotBlank @Size(min = 12, max = 72) String password
    ) {
        @Override public String toString() { return "CreateStaff[redacted]"; }
    }

    public record UpdateStaff(
            @NotBlank @Size(max = 100) String firstName,
            @NotBlank @Size(max = 100) String lastName,
            @Size(max = 20) String phoneNumber,
            @NotNull Role role
    ) {}

    public record ActiveRequest(@NotNull Boolean active) {}

    public AccountPage customers(String term, Boolean active, int page, int size) {
        requireAdmin();
        return list(CUSTOMER_ROLES, CUSTOMER_ROLES, term, active, page, size);
    }

    public AccountPage staff(String term, Boolean active, Role role, int page, int size) {
        requireAdmin();
        Set<Role> requested = role == null
                ? AdminAccountRules.STAFF_ROLES : Set.of(AdminAccountRules.staffRole(role));
        return list(AdminAccountRules.STAFF_ROLES, requested, term, active, page, size);
    }

    public Account customer(UUID id) {
        requireAdmin();
        return find(id, CUSTOMER_ROLES);
    }

    public Account staffMember(UUID id) {
        requireAdmin();
        return find(id, AdminAccountRules.STAFF_ROLES);
    }

    @Transactional
    public Account setCustomerActive(UUID id, boolean active) {
        requireAdmin();
        User user = targetForUpdate(id, CUSTOMER_ROLES);
        user.setActive(active);
        return view(users.saveAndFlush(user));
    }

    @Transactional
    public Account setStaffActive(UUID id, boolean active) {
        requireAdmin();
        User user = targetForUpdate(id, AdminAccountRules.STAFF_ROLES);
        user.setActive(active);
        return view(users.saveAndFlush(user));
    }

    @Transactional
    public Account createStaff(CreateStaff input) {
        requireAdmin();
        Role role = AdminAccountRules.staffRole(input.role());
        AdminAccountRules.validatePassword(input.password());
        String email = input.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) {
            throw new BusinessRuleException("An account with this email already exists.");
        }

        User user = new User();
        user.setFirstName(input.firstName().trim());
        user.setLastName(input.lastName().trim());
        user.setEmail(email);
        user.setPhoneNumber(phone(input.phoneNumber()));
        user.setRole(role);
        user.setActive(true);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setEmailVerified(false);
        user.setPasswordHash(encoder.encode(input.password()));
        return view(users.saveAndFlush(user));
    }

    @Transactional
    public Account updateStaff(UUID id, UpdateStaff input) {
        requireAdmin();
        Role role = AdminAccountRules.staffRole(input.role());
        User user = targetForUpdate(id, AdminAccountRules.STAFF_ROLES);
        user.setFirstName(input.firstName().trim());
        user.setLastName(input.lastName().trim());
        user.setPhoneNumber(phone(input.phoneNumber()));
        user.setRole(role);
        // Email/identity and password intentionally cannot be changed here.
        return view(users.saveAndFlush(user));
    }

    private AccountPage list(Collection<Role> scope, Collection<Role> requested,
                             String term, Boolean active, int page, int size) {
        AdminAccountRules.validatePage(page, size);
        String search = term == null ? "" : term.trim().toLowerCase(Locale.ROOT);
        if (search.length() > 100) throw new BusinessRuleException("Search text is too long.");
        var result = accounts.search(requested, active == null, Boolean.TRUE.equals(active), search, PageRequest.of(
                page, size, Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("id"))));
        long total = accounts.countByRoleIn(scope);
        long enabled = accounts.countByRoleInAndActiveTrue(scope);
        return new AccountPage(result.getContent().stream().map(this::view).toList(),
                result.getTotalElements(), result.getTotalPages(), page, size,
                total, enabled, total - enabled);
    }

    private Account find(UUID id, Collection<Role> scope) {
        return accounts.findByIdAndRoleIn(id, scope).map(this::view)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found."));
    }

    private User targetForUpdate(UUID id, Collection<Role> scope) {
        return accounts.findForUpdate(id)
                .filter(user -> scope.contains(user.getRole()))
                .orElseThrow(() -> new ResourceNotFoundException("Account not found."));
    }

    private Account view(User user) {
        return new Account(user.getId(), user.getFirstName(), user.getLastName(),
                user.getEmail(), user.getPhoneNumber(), user.getProfileImageUrl(), user.getRole(),
                user.getAuthProvider(), user.isActive(), user.isEmailVerified(),
                user.getCreatedAt(), user.getUpdatedAt());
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

    private void requireAdmin() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AccessDeniedException("Authentication required.");
        }
        users.findByEmailIgnoreCase(auth.getName())
                .filter(User::isActive)
                .filter(user -> user.getRole() == Role.ADMIN)
                .orElseThrow(() -> new AccessDeniedException("Admin access required."));
    }
}
