package com.brewandbloom.backend.config;

import com.brewandbloom.backend.security.CustomUserDetailsService;
import com.brewandbloom.backend.security.JwtAuthenticationFilter;
import com.brewandbloom.backend.security.DeviceAuthenticationFilter;
import com.brewandbloom.backend.service.TableDeviceService;

import jakarta.servlet.DispatcherType;
import lombok.RequiredArgsConstructor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    private final CustomUserDetailsService userDetailsService;

    private final PasswordEncoder passwordEncoder;

    private final TableDeviceService tableDeviceService;

    @org.springframework.beans.factory.annotation.Value("${app.cors.allowed-origins:http://localhost:5173,http://10.92.29.41:5173}")
    private String allowedOrigins;

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(
                        userDetailsService
                );

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager() {

        return new ProviderManager(
                authenticationProvider()
        );
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http

                .csrf(AbstractHttpConfigurer::disable)

                .cors(cors -> cors.configurationSource(
                        corsConfigurationSource()
                ))

                .formLogin(AbstractHttpConfigurer::disable)

                .httpBasic(AbstractHttpConfigurer::disable)

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .exceptionHandling(exception -> exception

                        .authenticationEntryPoint(
                                (request, response, authException) ->
                                        response.setStatus(
                                                HttpStatus.UNAUTHORIZED.value()
                                        )
                        )

                        .accessDeniedHandler(
                                (request, response, accessDeniedException) ->
                                        response.setStatus(
                                                HttpStatus.FORBIDDEN.value()
                                        )
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // Error dispatches must retain their original 4xx/5xx status.
                        // Direct requests (including /error) still follow the rules below.
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()

                        // CORS PREFLIGHT

                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // DISABLE LEGACY ORDERING APIs

                        .requestMatchers(
                                "/api/cart",
                                "/api/cart/**",
                                "/api/menu/calculate-price",
                                "/api/menu/calculate-price/**"
                        ).denyAll()

                        // PUBLIC USER AUTHENTICATION

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/google"
                        ).permitAll()

                        // SESSION VALIDATION — authenticated human accounts only.
                        .requestMatchers(HttpMethod.GET, "/api/auth/me")
                        .hasAnyRole("CUSTOMER", "ADMIN", "CASHIER", "BARISTA", "WAITER")

                        // PUBLIC DEVICE PAIRING

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/kiosk/devices/pair"
                        ).permitAll()

                        // REGISTERED TABLE DEVICES

                        .requestMatchers(
                                "/api/kiosk/**"
                        ).hasRole("TABLE_DEVICE")

                        // HEALTH ENDPOINTS

                        .requestMatchers(
                                HttpMethod.GET,
                                "/actuator/health",
                                "/actuator/health/**"
                        ).permitAll()

                        // PUBLIC DIGITAL RECEIPTS

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/receipts"
                        ).permitAll()

                        .requestMatchers(
                                "/api/receipts",
                                "/api/receipts/**"
                        ).denyAll()

                        // PUBLIC CUSTOMER REVIEWS

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/public/reviews",
                                "/api/public/reviews/summary"
                        ).permitAll()

                        .requestMatchers(
                                "/api/public/reviews",
                                "/api/public/reviews/**"
                        ).denyAll()

                        // DISABLE GUEST RESERVATIONS

                        .requestMatchers(
                                "/api/public/reservations",
                                "/api/public/reservations/**"
                        ).denyAll()

                        // AUTHENTICATED CUSTOMER RESERVATIONS

                        .requestMatchers(
                                "/api/customer/reservations",
                                "/api/customer/reservations/**",
                                "/api/customer/loyalty",
                                "/api/customer/loyalty/**"
                        ).hasRole("CUSTOMER")

                        // PUBLIC MENU

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/menu/**"
                        ).permitAll()

                        .requestMatchers(
                                "/api/menu/**"
                        ).denyAll()

                        // CUSTOMER PROFILE

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/users/me"
                        ).hasRole("CUSTOMER")

                        // ADMIN ENDPOINTS

                        .requestMatchers(
                                "/api/admin/**"
                        ).hasRole("ADMIN")

                        // STAFF RESERVATION ENDPOINTS

                        .requestMatchers(
                                "/api/staff/reservations",
                                "/api/staff/reservations/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "CASHIER",
                                "WAITER"
                        )

                        // Cashier-only actions also have method-level checks.
                        .requestMatchers(
                                "/api/staff/loyalty/**",
                                "/api/staff/bills/*/payments",
                                "/api/staff/bills/*/payments/**"
                        ).hasAnyRole("ADMIN", "CASHIER")

                        .requestMatchers(HttpMethod.PATCH, "/api/staff/orders/*/cancel")
                        .hasAnyRole("ADMIN", "CASHIER")

                        // COMMON STAFF ENDPOINTS

                        .requestMatchers(
                                "/api/staff/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "CASHIER",
                                "BARISTA",
                                "WAITER"
                        )

                        // ROLE-SPECIFIC STAFF ENDPOINTS

                        .requestMatchers(
                                "/api/cashier/**"
                        ).hasAnyRole(
                                "CASHIER",
                                "ADMIN"
                        )

                        .requestMatchers(
                                "/api/barista/**"
                        ).hasAnyRole(
                                "BARISTA",
                                "ADMIN"
                        )

                        .requestMatchers(
                                "/api/waiter/**"
                        ).hasAnyRole(
                                "WAITER",
                                "ADMIN"
                        )

                        // New endpoints must be deliberately assigned a permission rule.
                        .anyRequest().denyAll()
                )

                .authenticationProvider(
                        authenticationProvider()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                .addFilterBefore(
                        new DeviceAuthenticationFilter(
                                tableDeviceService
                        ),
                        JwtAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                java.util.Arrays.stream(allowedOrigins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList()
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(
                List.of(
                        "Authorization",
                        "Content-Type"
                )
        );

        configuration.setAllowCredentials(false);

        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }
}