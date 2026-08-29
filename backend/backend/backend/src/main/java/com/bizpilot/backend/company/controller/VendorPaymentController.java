package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateVendorPaymentRequest;
import com.bizpilot.backend.company.dto.PaymentSummaryResponse;
import com.bizpilot.backend.company.dto.VendorPaymentHistoryResponse;
import com.bizpilot.backend.company.dto.VendorPaymentResponse;
import com.bizpilot.backend.company.service.VendorPaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}")
@RequiredArgsConstructor
public class VendorPaymentController {

    private final VendorPaymentService vendorPaymentService;

    @PostMapping("/purchases/{purchaseId}/payments")
    public ResponseEntity<VendorPaymentResponse> createPayment(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            @Valid @RequestBody CreateVendorPaymentRequest request,
            Authentication authentication) {

        VendorPaymentResponse response =
                vendorPaymentService.createPayment(
                        companyId,
                        purchaseId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/purchases/{purchaseId}/payments")
    public ResponseEntity<List<VendorPaymentResponse>> getPurchasePayments(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorPaymentService.getPurchasePayments(
                        companyId,
                        purchaseId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/purchases/{purchaseId}/payments/summary")
    public ResponseEntity<PaymentSummaryResponse> getPaymentSummary(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorPaymentService.getPaymentSummary(
                        companyId,
                        purchaseId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/purchases/{purchaseId}/payments/{paymentId}")
    public ResponseEntity<VendorPaymentResponse> getPayment(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            @PathVariable Long paymentId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorPaymentService.getPayment(
                        companyId,
                        paymentId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/vendors/{vendorId}/payments")
    public ResponseEntity<List<VendorPaymentHistoryResponse>> getVendorPaymentHistory(
            @PathVariable Long companyId,
            @PathVariable Long vendorId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorPaymentService.getVendorPaymentHistory(
                        companyId,
                        vendorId,
                        authentication.getName()
                )
        );
    }
}