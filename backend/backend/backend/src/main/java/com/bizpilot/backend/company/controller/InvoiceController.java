package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateInvoiceRequest;
import com.bizpilot.backend.company.dto.InvoiceResponse;
import com.bizpilot.backend.company.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    @PostMapping
    public ResponseEntity<InvoiceResponse> createInvoice(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateInvoiceRequest request,
            Authentication authentication) {

        InvoiceResponse response =
                invoiceService.createInvoice(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<InvoiceResponse>> getInvoices(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.getInvoices(
                        companyId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/{invoiceId}")
    public ResponseEntity<InvoiceResponse> getInvoice(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.getInvoice(
                        companyId,
                        invoiceId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<InvoiceResponse>> getCustomerInvoices(
            @PathVariable Long companyId,
            @PathVariable Long customerId,
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.getCustomerInvoices(
                        companyId,
                        customerId,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{invoiceId}/issue")
    public ResponseEntity<InvoiceResponse> issueInvoice(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.issueInvoice(
                        companyId,
                        invoiceId,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{invoiceId}/cancel")
    public ResponseEntity<InvoiceResponse> cancelInvoice(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                invoiceService.cancelInvoice(
                        companyId,
                        invoiceId,
                        authentication.getName()
                )
        );
    }
}