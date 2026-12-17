package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.request.CafeTableRequest;
import com.brewandbloom.backend.dto.response.CafeTableResponse;
import com.brewandbloom.backend.service.CafeTableService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/tables")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminCafeTableController {

    private final CafeTableService cafeTableService;

    // ==========================================
    // CREATE TABLE
    // ==========================================

    @PostMapping
    public ResponseEntity<CafeTableResponse> createTable(
            @Valid @RequestBody CafeTableRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        cafeTableService.createTable(request)
                );
    }

    // ==========================================
    // UPDATE TABLE
    // ==========================================

    @PutMapping("/{tableId}")
    public ResponseEntity<CafeTableResponse> updateTable(
            @PathVariable UUID tableId,
            @Valid @RequestBody CafeTableRequest request
    ) {

        return ResponseEntity.ok(
                cafeTableService.updateTable(
                        tableId,
                        request
                )
        );
    }

    // ==========================================
    // GET ALL TABLES
    // ==========================================

    @GetMapping
    public ResponseEntity<List<CafeTableResponse>>
    getAllTables() {

        return ResponseEntity.ok(
                cafeTableService.getAllTables()
        );
    }

    // ==========================================
    // GET ACTIVE TABLES
    // ==========================================

    @GetMapping("/active")
    public ResponseEntity<List<CafeTableResponse>>
    getActiveTables() {

        return ResponseEntity.ok(
                cafeTableService.getActiveTables()
        );
    }

    // ==========================================
    // GET INACTIVE TABLES
    // ==========================================

    @GetMapping("/inactive")
    public ResponseEntity<List<CafeTableResponse>>
    getInactiveTables() {

        return ResponseEntity.ok(
                cafeTableService.getInactiveTables()
        );
    }

    // ==========================================
    // GET TABLE BY ID
    // ==========================================

    @GetMapping("/{tableId}")
    public ResponseEntity<CafeTableResponse> getTableById(
            @PathVariable UUID tableId
    ) {

        return ResponseEntity.ok(
                cafeTableService.getTableById(tableId)
        );
    }

    // ==========================================
    // ACTIVATE TABLE
    // ==========================================

    @PatchMapping("/{tableId}/activate")
    public ResponseEntity<CafeTableResponse> activateTable(
            @PathVariable UUID tableId
    ) {

        return ResponseEntity.ok(
                cafeTableService.activateTable(tableId)
        );
    }

    // ==========================================
    // DEACTIVATE TABLE
    // ==========================================

    @PatchMapping("/{tableId}/deactivate")
    public ResponseEntity<CafeTableResponse> deactivateTable(
            @PathVariable UUID tableId
    ) {

        return ResponseEntity.ok(
                cafeTableService.deactivateTable(tableId)
        );
    }

    // ==========================================
    // MAINTENANCE MODE
    // ==========================================

    @PatchMapping("/{tableId}/maintenance")
    public ResponseEntity<CafeTableResponse> setMaintenance(
            @PathVariable UUID tableId,
            @RequestParam boolean maintenance
    ) {

        return ResponseEntity.ok(
                cafeTableService.setMaintenance(
                        tableId,
                        maintenance
                )
        );
    }
}