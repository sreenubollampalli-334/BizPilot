package com.bizpilot.backend.payment.controller;

import com.bizpilot.backend.payment.dto.RazorpayOrderResponse;
import com.bizpilot.backend.payment.service.RazorpayPaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import com.bizpilot.backend.payment.dto.RazorpayPaymentResponse;
import com.bizpilot.backend.payment.dto.VerifyRazorpayPaymentRequest;

@RestController
@RequestMapping("/api/companies/{companyId}/razorpay")
@RequiredArgsConstructor
public class RazorpayPaymentController {

    private final RazorpayPaymentService razorpayPaymentService;

    @PostMapping("/invoices/{invoiceId}/order")
    public ResponseEntity<RazorpayOrderResponse> createOrder(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                razorpayPaymentService.createOrder(
                        companyId,
                        invoiceId,
                        authentication.getName()
                )
        );
    }
    @PostMapping("/invoices/{invoiceId}/verify")
    public ResponseEntity<RazorpayPaymentResponse> verifyPayment(
            @PathVariable Long companyId,
            @PathVariable Long invoiceId,
            @Valid @RequestBody VerifyRazorpayPaymentRequest request,
            Authentication authentication) {

        if (!invoiceId.equals(
                request.getInvoiceId()
        )) {

            throw new RuntimeException(
                    "Invoice ID in URL and request body must match"
            );
        }

        return ResponseEntity.ok(
                razorpayPaymentService.verifyPayment(
                        companyId,
                        request,
                        authentication.getName()
                )
        );
    }
}