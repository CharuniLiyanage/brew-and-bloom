package com.brewandbloom.backend.util;

import java.nio.charset.StandardCharsets;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;

import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

public final class ReservationTokenUtil {

    private static final SecureRandom SECURE_RANDOM =
            new SecureRandom();

    private static final int TOKEN_BYTES = 32;

    private ReservationTokenUtil() {
    }

    // ==========================================
    // GENERATE SECURE ACCESS TOKEN
    // ==========================================

    public static String generateAccessToken() {

        byte[] bytes = new byte[TOKEN_BYTES];

        SECURE_RANDOM.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    // ==========================================
    // HASH ACCESS TOKEN
    // ==========================================

    public static String hashAccessToken(String token) {

        if (token == null
                || !token.matches("^[A-Za-z0-9_-]{43}$")) {

            throw new IllegalArgumentException(
                    "Invalid reservation access token"
            );
        }

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hashedBytes = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of()
                    .formatHex(hashedBytes);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "Unable to hash reservation token",
                    exception
            );
        }
    }

    // ==========================================
    // VERIFY ACCESS TOKEN
    // ==========================================

    public static boolean matches(
            String token,
            String expectedHash
    ) {

        if (token == null
                || expectedHash == null
                || !token.matches("^[A-Za-z0-9_-]{43}$")
                || !expectedHash.matches("^[a-f0-9]{64}$")) {

            return false;
        }

        String actualHash = hashAccessToken(token);

        return MessageDigest.isEqual(

                actualHash.getBytes(
                        StandardCharsets.US_ASCII
                ),

                expectedHash.getBytes(
                        StandardCharsets.US_ASCII
                )
        );
    }

    // ==========================================
    // GENERATE RESERVATION REFERENCE
    // ==========================================

    public static String generateReference() {

        return "RES-"
                + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);
    }
}