package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.InvoiceResponse;
import com.bizpilot.backend.company.service.InvoiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/invoices")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class CustomerInvoiceController {

    private final InvoiceService invoiceService;


    // =========================================================
    // GET MY INVOICES
    // =========================================================

    @Operation(
            summary = "Get my invoices"
    )
    @GetMapping
    public ResponseEntity<List<InvoiceResponse>> getMyInvoices(
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.getMyInvoices(
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // GET MY INVOICE
    // =========================================================

    @Operation(
            summary = "Get my invoice"
    )
    @GetMapping("/{invoiceId}")
    public ResponseEntity<InvoiceResponse> getMyInvoice(
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.getMyInvoice(
                        invoiceId,
                        authentication.getName()
                )
        );
    }
}