package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateCustomerPaymentRequest;
import com.bizpilot.backend.company.dto.CustomerPaymentResponse;
import com.bizpilot.backend.company.dto.CustomerPaymentSummaryResponse;
import com.bizpilot.backend.company.service.CustomerPaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CustomerPaymentController {

    private final CustomerPaymentService customerPaymentService;


    // =========================================================
    // COMPANY / OWNER / MANAGER
    // =========================================================

    @PostMapping(
            "/companies/{companyId}/invoices/{invoiceId}/payments"
    )
    public ResponseEntity<CustomerPaymentResponse> createPayment(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            @Valid @RequestBody CreateCustomerPaymentRequest request,
            Authentication authentication) {

        if (!invoiceId.equals(request.getInvoiceId())) {
            throw new RuntimeException(
                    "Invoice ID in URL and request body must match"
            );
        }

        CustomerPaymentResponse response =
                customerPaymentService.createPayment(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    @GetMapping(
            "/companies/{companyId}/invoices/{invoiceId}/payments"
    )
    public ResponseEntity<List<CustomerPaymentResponse>>
    getInvoicePayments(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerPaymentService.getInvoicePayments(
                        companyId,
                        invoiceId,
                        authentication.getName()
                )
        );
    }


    @GetMapping(
            "/companies/{companyId}/invoices/{invoiceId}/payments/summary"
    )
    public ResponseEntity<CustomerPaymentSummaryResponse>
    getPaymentSummary(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerPaymentService.getPaymentSummary(
                        companyId,
                        invoiceId,
                        authentication.getName()
                )
        );
    }


    @GetMapping(
            "/companies/{companyId}/payments"
    )
    public ResponseEntity<List<CustomerPaymentResponse>>
    getPayments(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerPaymentService.getPayments(
                        companyId,
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // CUSTOMER
    // =========================================================

    @GetMapping("/customer/payments")
    public ResponseEntity<List<CustomerPaymentResponse>>
    getMyPayments(
            Authentication authentication) {

        return ResponseEntity.ok(
                customerPaymentService.getMyPayments(
                        authentication.getName()
                )
        );
    }


    @GetMapping(
            "/customer/invoices/{invoiceId}/payments"
    )
    public ResponseEntity<List<CustomerPaymentResponse>>
    getMyInvoicePayments(
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerPaymentService.getMyInvoicePayments(
                        invoiceId,
                        authentication.getName()
                )
        );
    }


    @GetMapping(
            "/customer/invoices/{invoiceId}/payments/summary"
    )
    public ResponseEntity<CustomerPaymentSummaryResponse>
    getMyPaymentSummary(
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerPaymentService.getMyPaymentSummary(
                        invoiceId,
                        authentication.getName()
                )
        );
    }
}