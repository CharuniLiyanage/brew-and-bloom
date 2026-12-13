package com.brewandbloom.backend.security;

import java.security.Principal;
import java.util.UUID;

public record DevicePrincipal(
        UUID deviceId,
        UUID tableId
) implements Principal {

    @Override
    public String getName() {
        return deviceId.toString();
    }
}