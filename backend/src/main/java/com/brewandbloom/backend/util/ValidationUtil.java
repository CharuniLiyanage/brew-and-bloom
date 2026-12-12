package com.brewandbloom.backend.util;

import java.math.BigDecimal;
import java.net.URI;

public final class ValidationUtil {

    private ValidationUtil() {
    }

    public static String requiredText(
            String value,
            String fieldName
    ) {

        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(
                    fieldName + " is required"
            );
        }

        return value.trim();
    }

    public static String optionalText(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    public static String validateImageUrl(String value) {

        String url = optionalText(value);

        if (url == null) {
            return null;
        }

        if (url.length() > 2048) {
            throw new IllegalArgumentException(
                    "Image URL is too long"
            );
        }

        URI uri;

        try {
            uri = URI.create(url);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException(
                    "Invalid image URL"
            );
        }

        if (!"https".equalsIgnoreCase(uri.getScheme())
                || uri.getHost() == null
                || uri.getUserInfo() != null) {

            throw new IllegalArgumentException(
                    "Image URL must be a valid HTTPS URL"
            );
        }

        return url;
    }

    public static BigDecimal validatePrice(
            BigDecimal price,
            String fieldName
    ) {

        if (price == null) {
            throw new IllegalArgumentException(
                    fieldName + " is required"
            );
        }

        if (price.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    fieldName + " cannot be negative"
            );
        }

        if (price.stripTrailingZeros().scale() > 2) {
            throw new IllegalArgumentException(
                    fieldName + " can have only two decimal places"
            );
        }

        if (price.compareTo(
                new BigDecimal("99999999.99")
        ) > 0) {

            throw new IllegalArgumentException(
                    fieldName + " exceeds the maximum allowed price"
            );
        }

        return price.setScale(2);
    }

    public static int validateDisplayOrder(Integer value) {

        if (value == null || value < 0) {
            throw new IllegalArgumentException(
                    "Display order must be zero or greater"
            );
        }

        return value;
    }
}