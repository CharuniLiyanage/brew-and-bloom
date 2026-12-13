package com.brewandbloom.backend.config;

import com.brewandbloom.backend.security.CustomUserDetailsService;
import com.brewandbloom.backend.security.JwtAuthenticationFilter;
import com.brewandbloom.backend.security.DeviceAuthenticationFilter;
import com.brewandbloom.backend.service.TableDeviceService;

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

                        // CORS preflight

                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // Disable legacy customer ordering APIs

                        .requestMatchers(
                                "/api/cart",
                                "/api/cart/**",
                                "/api/menu/calculate-price",
                                "/api/menu/calculate-price/**"
                        ).denyAll()

                        // Public user authentication

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/google"
                        ).permitAll()

                        // Public device pairing

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/kiosk/devices/pair"
                        ).permitAll()

                        // Registered table devices only

                        .requestMatchers(
                                "/api/kiosk/**"
                        ).hasRole("TABLE_DEVICE")

                        // Health endpoints

                        .requestMatchers(
                                HttpMethod.GET,
                                "/actuator/health",
                                "/actuator/health/**"
                        ).permitAll()

                        // Public digital receipt - token required by service

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/receipts"
                        ).permitAll()

                        .requestMatchers(
                                "/api/receipts",
                                "/api/receipts/**"
                        ).denyAll()

                        // Public customer reviews - read only

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/public/reviews",
                                "/api/public/reviews/summary"
                        ).permitAll()

                        .requestMatchers(
                                "/api/public/reviews",
                                "/api/public/reviews/**"
                        ).denyAll()

                        // Public menu - read only

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/menu/**"
                        ).permitAll()

                        // Deny other public menu operations

                        .requestMatchers(
                                "/api/menu/**"
                        ).denyAll()

                        // Customer profile

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/users/me"
                        ).hasRole("CUSTOMER")

                        // Admin endpoints

                        .requestMatchers(
                                "/api/admin/**"
                        ).hasRole("ADMIN")

                        // Common staff endpoints

                        .requestMatchers(
                                "/api/staff/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "CASHIER",
                                "BARISTA",
                                "WAITER"
                        )

                        // Staff endpoints

                        .requestMatchers(
                                "/api/cashier/**"
                        ).hasAnyRole("CASHIER", "ADMIN")

                        .requestMatchers(
                                "/api/barista/**"
                        ).hasAnyRole("BARISTA", "ADMIN")

                        .requestMatchers(
                                "/api/waiter/**"
                        ).hasAnyRole("WAITER", "ADMIN")

                        // Existing authenticated user endpoints

                        .anyRequest().hasAnyRole(
                                "CUSTOMER",
                                "ADMIN",
                                "CASHIER",
                                "BARISTA",
                                "WAITER"
                        )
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
                List.of(
                        "http://localhost:5173",
                        "http://10.92.29.41:5173"
                )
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