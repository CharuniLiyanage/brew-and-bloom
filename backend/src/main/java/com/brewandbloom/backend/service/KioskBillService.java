package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.BillResponse;
import com.brewandbloom.backend.security.DevicePrincipal;

import java.util.UUID;

public interface KioskBillService {

    BillResponse requestBill(
            DevicePrincipal principal,
            UUID sessionId
    );

    BillResponse getCurrentBill(
            DevicePrincipal principal,
            UUID sessionId
    );
}