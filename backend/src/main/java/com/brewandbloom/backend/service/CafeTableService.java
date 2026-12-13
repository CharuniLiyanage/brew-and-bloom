package com.brewandbloom.backend.service;

import com.brewandbloom.backend.dto.request.CafeTableRequest;
import com.brewandbloom.backend.dto.response.CafeTableResponse;

import java.util.List;
import java.util.UUID;

public interface CafeTableService {

    CafeTableResponse createTable(
            CafeTableRequest request
    );

    CafeTableResponse updateTable(
            UUID tableId,
            CafeTableRequest request
    );

    List<CafeTableResponse> getAllTables();

    List<CafeTableResponse> getActiveTables();

    List<CafeTableResponse> getInactiveTables();

    CafeTableResponse getTableById(
            UUID tableId
    );

    CafeTableResponse activateTable(
            UUID tableId
    );

    CafeTableResponse deactivateTable(
            UUID tableId
    );

    CafeTableResponse setMaintenance(
            UUID tableId,
            boolean maintenance
    );

}