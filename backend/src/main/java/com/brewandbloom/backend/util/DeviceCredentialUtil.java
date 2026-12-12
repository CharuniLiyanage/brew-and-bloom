package com.brewandbloom.backend.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

public final class DeviceCredentialUtil {

    private static final SecureRandom RANDOM =
            new SecureRandom();

    private DeviceCredentialUtil() {}

    public static String generateSecret(int byteCount) {

        byte[] bytes = new byte[byteCount];

        RANDOM.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    public static String hash(String value) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            return HexFormat.of().formatHex(
                    digest.digest(
                            value.getBytes(
                                    StandardCharsets.UTF_8
                            )
                    )
            );

        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(
                    "SHA-256 is unavailable",
                    exception
            );
        }
    }

    public static boolean matches(
            String rawValue,
            String expectedHash
    ) {

        if (rawValue == null || expectedHash == null) {
            return false;
        }

        return MessageDigest.isEqual(
                hash(rawValue).getBytes(StandardCharsets.UTF_8),
                expectedHash.getBytes(StandardCharsets.UTF_8)
        );
    }

    public static String createToken(
            UUID id,
            String secret
    ) {
        return id + "." + secret;
    }

    public static ParsedToken parseToken(String token) {

        if (token == null || token.length() > 150) {
            throw new IllegalArgumentException(
                    "Invalid device token"
            );
        }

        String[] parts = token.trim().split("\\.", -1);

        if (parts.length != 2
                || !parts[1].matches(
                "[A-Za-z0-9_-]{22,43}"
        )) {

            throw new IllegalArgumentException(
                    "Invalid device token"
            );
        }

        return new ParsedToken(
                UUID.fromString(parts[0]),
                parts[1]
        );
    }

    public record ParsedToken(
            UUID id,
            String secret
    ) {}
}