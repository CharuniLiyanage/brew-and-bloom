
package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.DigitalReceiptResponse;
import com.brewandbloom.backend.dto.response.ReceiptAccessResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.UUID;

public interface DigitalReceiptService {

    ReceiptAccessResponse issueReceiptAccess(
            DevicePrincipal principal,
            UUID sessionId
    );

    DigitalReceiptResponse getReceipt(
            String token
    );
}
