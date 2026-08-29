package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.ReceivableInvoiceResponse;
import com.bizpilot.backend.company.dto.ReceivablesSummaryResponse;
import com.bizpilot.backend.company.service.ManagerReceivablesService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/receivables")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ManagerReceivablesController {

    private final ManagerReceivablesService
            managerReceivablesService;


    // =========================================================
    // SUMMARY
    // =========================================================

    @Operation(
            summary = "Get receivables summary"
    )
    @GetMapping
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<ReceivablesSummaryResponse>
    getSummary(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                managerReceivablesService.getSummary(
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // DETAILS
    // =========================================================

    @Operation(
            summary = "Get receivable invoice details"
    )
    @GetMapping("/details")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<
            List<ReceivableInvoiceResponse>
            >
    getDetails(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                managerReceivablesService.getDetails(
                        authentication.getName()
                )
        );
    }
}