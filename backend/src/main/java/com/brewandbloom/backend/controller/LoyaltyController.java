package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.service.loyalty.LoyaltyService;
import com.brewandbloom.backend.service.loyalty.LoyaltyService.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class LoyaltyController {
    private final LoyaltyService service;
    public record IssueRequest(@NotNull UUID requestId) {}

    @GetMapping("/api/customer/loyalty")
    @PreAuthorize("hasRole('CUSTOMER')")
    public Wallet wallet() { return service.wallet(); }

    @PostMapping("/api/customer/loyalty/vouchers")
    @PreAuthorize("hasRole('CUSTOMER')")
    public Voucher issue(@Valid @RequestBody IssueRequest request) { return service.issue(request.requestId()); }

    @GetMapping("/api/staff/loyalty/vouchers/{code}")
    @PreAuthorize("hasAnyRole('ADMIN','CASHIER')")
    public Voucher inspect(@PathVariable UUID code) { return service.inspect(code); }

    @PostMapping("/api/staff/loyalty/vouchers/{code}/redeem")
    @PreAuthorize("hasAnyRole('ADMIN','CASHIER')")
    public Voucher redeem(@PathVariable UUID code) { return service.redeem(code); }
}
