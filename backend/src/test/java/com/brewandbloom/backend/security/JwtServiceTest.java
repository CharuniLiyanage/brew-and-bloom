package com.brewandbloom.backend.security;

import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private SecretKey signingKey;
    private final UserDetails admin = User.withUsername("admin@example.test")
            .password("test-only").roles("ADMIN").build();

    @BeforeEach
    void setUp() {
        // Generate an isolated test-only secret (never read real configuration).
        signingKey = Jwts.SIG.HS256.key().build();
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secretKey",
                Base64.getEncoder().encodeToString(signingKey.getEncoded()));
        ReflectionTestUtils.setField(jwtService, "expiration", 60000L);
    }

    @Test
    void acceptsValidSignedTokenForActiveUser() {
        String token = jwtService.generateToken(admin);
        assertEquals(admin.getUsername(), jwtService.extractUsername(token));
        assertTrue(jwtService.isTokenValid(token, admin));
    }

    @Test
    void rejectsTokenForAnotherUser() {
        UserDetails other = User.withUsername("customer@example.test")
                .password("test-only").roles("CUSTOMER").build();
        assertFalse(jwtService.isTokenValid(jwtService.generateToken(admin), other));
    }

    @Test
    void rejectsDisabledAndLockedUsers() {
        String token = jwtService.generateToken(admin);
        UserDetails disabled = User.withUsername(admin.getUsername())
                .password("test-only").roles("ADMIN").disabled(true).build();
        UserDetails locked = User.withUsername(admin.getUsername())
                .password("test-only").roles("ADMIN").accountLocked(true).build();

        assertFalse(jwtService.isTokenValid(token, disabled));
        assertFalse(jwtService.isTokenValid(token, locked));
    }

    @Test
    void rejectsExpiredToken() {
        String token = Jwts.builder().subject(admin.getUsername())
                .expiration(Date.from(Instant.now().minusSeconds(60)))
                .signWith(signingKey).compact();
        assertThrows(JwtException.class, () -> jwtService.extractUsername(token));
    }

    @Test
    void rejectsMissingExpiryAndMissingSubject() {
        String noExpiry = Jwts.builder().subject(admin.getUsername())
                .signWith(signingKey).compact();
        String noSubject = Jwts.builder()
                .expiration(Date.from(Instant.now().plusSeconds(60)))
                .signWith(signingKey).compact();
        assertThrows(JwtException.class, () -> jwtService.extractUsername(noExpiry));
        assertThrows(JwtException.class, () -> jwtService.extractUsername(noSubject));
    }

    @Test
    void rejectsWrongSignatureAndMalformedToken() {
        SecretKey otherKey = Jwts.SIG.HS256.key().build();
        String forged = Jwts.builder().subject(admin.getUsername())
                .expiration(Date.from(Instant.now().plusSeconds(60)))
                .signWith(otherKey).compact();
        assertThrows(JwtException.class, () -> jwtService.extractUsername(forged));
        assertThrows(JwtException.class, () -> jwtService.extractUsername("invalid.token"));
    }
}
