package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.UserResponse;
import com.brewandbloom.backend.service.admin.CafeSettingsService;
import com.brewandbloom.backend.service.admin.CafeSettingsService.Billing;
import com.brewandbloom.backend.service.admin.CafeSettingsService.BillingInput;
import com.brewandbloom.backend.service.admin.CafeSettingsService.ProfileInput;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/settings")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminSettingsController {

    private final CafeSettingsService settings;

    @GetMapping("/billing")
    public Billing billing() {
        return settings.billingForAdmin();
    }

    @PutMapping("/billing")
    public Billing updateBilling(@Valid @RequestBody BillingInput input) {
        return settings.updateBilling(input);
    }

    @GetMapping("/profile")
    public UserResponse profile() {
        return settings.profile();
    }

    @PutMapping("/profile")
    public UserResponse updateProfile(@Valid @RequestBody ProfileInput input) {
        return settings.updateProfile(input);
    }
}
