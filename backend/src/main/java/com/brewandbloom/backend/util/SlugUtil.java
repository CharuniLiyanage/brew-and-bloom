package com.brewandbloom.backend.util;

import java.text.Normalizer;
import java.util.Locale;

public final class SlugUtil {

    private SlugUtil() {
    }

    public static String generateSlug(String value) {

        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(
                    "Name is required to generate a slug"
            );
        }

        String slug = Normalizer.normalize(
                        value.trim(),
                        Normalizer.Form.NFD
                )
                .replaceAll("\\p{M}+", "")
                .toLowerCase(Locale.ROOT)
                .replace("&", " and ")
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        if (slug.isBlank()) {
            throw new IllegalArgumentException(
                    "Unable to generate a valid slug"
            );
        }

        return slug;
    }
}