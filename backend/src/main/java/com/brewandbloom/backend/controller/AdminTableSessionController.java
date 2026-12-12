package com.brewandbloom.backend.controller;

import com.brewandbloom.backend.dto.response.TableSessionResponse;
import com.brewandbloom.backend.service.TableSessionService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/table-sessions")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminTableSessionController {

    private final TableSessionService sessionService;

    @GetMapping
    public ResponseEntity<List<TableSessionResponse>>
    getAllSessions() {

        return ResponseEntity.ok(
                sessionService.getAllSessions()
        );
    }

    @GetMapping("/open")
    public ResponseEntity<List<TableSessionResponse>>
    getOpenSessions() {

        return ResponseEntity.ok(
                sessionService.getOpenSessions()
        );
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<TableSessionResponse>
    getSessionById(

            @PathVariable UUID sessionId
    ) {

        return ResponseEntity.ok(
                sessionService.getSessionById(sessionId)
        );
    }
}