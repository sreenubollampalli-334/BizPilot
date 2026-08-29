package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.AuditLogResponse;
import com.bizpilot.backend.company.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/audit-logs")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class AuditLogController {

    private final AuditLogService auditLogService;


    // =====================================================
    // GET ALL ACTIVITY
    // =====================================================

    @Operation(
            summary = "Get company activity"
    )
    @GetMapping
    public ResponseEntity<List<AuditLogResponse>> getLogs(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                auditLogService.getLogs(
                        companyId
                )
        );
    }


    // =====================================================
    // GET RECENT ACTIVITY
    // =====================================================

    @Operation(
            summary = "Get recent company activity"
    )
    @GetMapping("/recent")
    public ResponseEntity<List<AuditLogResponse>> getRecentLogs(
            @PathVariable Long companyId,
            @RequestParam(
                    defaultValue = "10"
            ) int limit,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                auditLogService.getRecentLogs(
                        companyId,
                        Math.min(limit, 50)
                )
        );
    }
}