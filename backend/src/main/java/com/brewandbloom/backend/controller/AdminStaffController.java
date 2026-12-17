package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.enums.Role;
import com.brewandbloom.backend.service.admin.AdminAccountService;
import com.brewandbloom.backend.service.admin.AdminAccountService.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin/staff")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminStaffController {

    private final AdminAccountService accounts;

    @GetMapping
    public AccountPage staff(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) Role role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return accounts.staff(search, active, role, page, size);
    }

    @GetMapping("/{id}")
    public Account staffMember(@PathVariable UUID id) {
        return accounts.staffMember(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Account create(@Valid @RequestBody CreateStaff input) {
        return accounts.createStaff(input);
    }

    @PutMapping("/{id}")
    public Account update(@PathVariable UUID id, @Valid @RequestBody UpdateStaff input) {
        return accounts.updateStaff(id, input);
    }

    @PatchMapping("/{id}/active")
    public Account setActive(@PathVariable UUID id, @Valid @RequestBody ActiveRequest input) {
        return accounts.setStaffActive(id, input.active());
    }
}
