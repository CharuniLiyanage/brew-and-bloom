package com.brewandbloom.backend.security;

import com.brewandbloom.backend.config.SecurityConfig;
import com.brewandbloom.backend.service.TableDeviceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Tests the real URL authorization rules, using fake controller responses.
// No production data, live credentials, or database connection is required.
@SpringJUnitWebConfig(SecurityRouteTest.TestConfig.class)
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:5173")
class SecurityRouteTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        mvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void publicMenuIsReadableWithoutLogin() throws Exception {
        mvc.perform(get("/api/menu/products")).andExpect(status().isOk());
    }

    @Test
    void adminReportsRejectAnonymousAndNonAdmin() throws Exception {
        mvc.perform(get("/api/admin/reports")).andExpect(status().isUnauthorized());
        for (String role : new String[]{"CUSTOMER", "CASHIER", "BARISTA", "WAITER"}) {
            mvc.perform(get("/api/admin/reports").with(user("test").roles(role)))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(get("/api/admin/reports").with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void allHumanRolesCanValidateTheirSession() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        for (String role : new String[]{"CUSTOMER", "ADMIN", "CASHIER", "BARISTA", "WAITER"}) {
            mvc.perform(get("/api/auth/me").with(user("test").roles(role)))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void customerReservationsAreCustomerOnly() throws Exception {
        mvc.perform(get("/api/customer/reservations").with(user("customer").roles("CUSTOMER")))
                .andExpect(status().isOk());
        mvc.perform(get("/api/customer/reservations").with(user("admin").roles("ADMIN")))
                .andExpect(status().isForbidden());
    }

    @Test
    void cashierAndAdminOnlyCanAccessPaymentActions() throws Exception {
        String path = "/api/staff/bills/00000000-0000-0000-0000-000000000001/payments";
        for (String role : new String[]{"CUSTOMER", "BARISTA", "WAITER"}) {
            mvc.perform(post(path).with(user("test").roles(role)))
                    .andExpect(status().isForbidden());
        }
        for (String role : new String[]{"ADMIN", "CASHIER"}) {
            mvc.perform(post(path).with(user("test").roles(role)))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void cashierAndAdminOnlyCanCancelOrders() throws Exception {
        String path = "/api/staff/orders/00000000-0000-0000-0000-000000000001/cancel";
        for (String role : new String[]{"CUSTOMER", "BARISTA", "WAITER"}) {
            mvc.perform(patch(path).with(user("test").roles(role)))
                    .andExpect(status().isForbidden());
        }
        for (String role : new String[]{"ADMIN", "CASHIER"}) {
            mvc.perform(patch(path).with(user("test").roles(role)))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void kioskRequiresDeviceCredentialButPairingIsPublic() throws Exception {
        // MockMvc does not populate servletPath by default. The device filter
        // uses it to identify kiosk requests, just like the real servlet container.
        mvc.perform(get("/api/kiosk/device").servletPath("/api/kiosk/device")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/kiosk/device").servletPath("/api/kiosk/device").with(user("admin").roles("ADMIN")))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/kiosk/device").servletPath("/api/kiosk/device").header("Authorization", "Device invalid"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/kiosk/device").servletPath("/api/kiosk/device").header("Authorization", "Device test-only"))
                .andExpect(status().isOk());
        mvc.perform(post("/api/kiosk/devices/pair").servletPath("/api/kiosk/devices/pair")).andExpect(status().isOk());
    }

    @Test
    void unclassifiedAndRetiredRoutesAreDenied() throws Exception {
        mvc.perform(get("/api/unclassified").with(user("admin").roles("ADMIN")))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/cart").with(user("customer").roles("CUSTOMER")))
                .andExpect(status().isForbidden());
    }

    @Configuration
    @EnableWebMvc
    @Import(SecurityConfig.class)
    static class TestConfig {
        @Bean CustomUserDetailsService userDetailsService() {
            return mock(CustomUserDetailsService.class);
        }

        @Bean PasswordEncoder passwordEncoder() {
            return new BCryptPasswordEncoder();
        }

        @Bean JwtAuthenticationFilter jwtAuthenticationFilter(CustomUserDetailsService users) {
            return new JwtAuthenticationFilter(mock(JwtService.class), users);
        }

        @Bean TableDeviceService tableDeviceService() {
            TableDeviceService service = mock(TableDeviceService.class);
            when(service.authenticateDevice("invalid")).thenReturn(Optional.empty());
            when(service.authenticateDevice("test-only")).thenReturn(Optional.of(
                    new DevicePrincipal(UUID.randomUUID(), UUID.randomUUID())));
            return service;
        }

        @Bean TestController testController() { return new TestController(); }
    }

    @RestController
    static class TestController {
        @GetMapping({
                "/api/menu/products", "/api/admin/reports", "/api/auth/me",
                "/api/customer/reservations", "/api/kiosk/device", "/api/unclassified", "/api/cart"
        })
        String read() { return "ok"; }

        @PostMapping({"/api/staff/bills/{id}/payments", "/api/kiosk/devices/pair"})
        String write() { return "ok"; }

        @PatchMapping("/api/staff/orders/{id}/cancel")
        String cancel() { return "ok"; }
    }
}
