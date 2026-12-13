package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.response.BillResponse;
import com.brewandbloom.backend.enums.BillStatus;

import java.util.List;
import java.util.UUID;

public interface StaffBillService {

    List<BillResponse> getBills(
            BillStatus status
    );

    BillResponse getBill(
            UUID billId
    );
}