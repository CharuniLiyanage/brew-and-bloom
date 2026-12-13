
package com.brewandbloom.backend.dto.response;

import java.time.Instant;

public record ReceiptAccessResponse(

        String token,

        String billNumber,

        Instant expiresAt

) {
}
