package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.PendingInvoiceResponse;
import com.bizpilot.backend.company.service.ManagerInvoiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ManagerInvoiceController {

    private final ManagerInvoiceService managerInvoiceService;


    // =========================================================
    // PENDING INVOICES
    // =========================================================

    @Operation(
            summary = "Get pending invoices for manager"
    )
    @GetMapping("/pending-invoices")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<List<PendingInvoiceResponse>>
    getPendingInvoices(
            Authentication authentication
    ) {

        List<PendingInvoiceResponse> response =
                managerInvoiceService
                        .getPendingInvoices(
                                authentication.getName()
                        );

        return ResponseEntity.ok(
                response
        );
    }
}