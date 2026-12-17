package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.service.admin.AdminAccountService;
import com.brewandbloom.backend.service.admin.AdminAccountService.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminAccountService accounts;

    @GetMapping
    public AccountPage customers(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return accounts.customers(search, active, page, size);
    }

    @GetMapping("/{id}")
    public Account customer(@PathVariable UUID id) {
        return accounts.customer(id);
    }

    @PatchMapping("/{id}/active")
    public Account setActive(@PathVariable UUID id, @Valid @RequestBody ActiveRequest input) {
        return accounts.setCustomerActive(id, input.active());
    }
}
