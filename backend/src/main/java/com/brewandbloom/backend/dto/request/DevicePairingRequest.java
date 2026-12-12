package com.brewandbloom.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DevicePairingRequest(

        @NotBlank
        @Size(max = 150)
        String pairingCode,

        @NotBlank
        @Size(max = 100)
        String deviceName

) {}