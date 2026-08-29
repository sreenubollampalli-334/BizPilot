package com.bizpilot.backend.payment.controller;

import com.bizpilot.backend.payment.dto.RazorpayOrderResponse;
import com.bizpilot.backend.payment.dto.RazorpayPaymentResponse;
import com.bizpilot.backend.payment.dto.VerifyRazorpayPaymentRequest;
import com.bizpilot.backend.payment.service.RazorpayPaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer/razorpay")
@RequiredArgsConstructor
public class CustomerRazorpayPaymentController {

    private final RazorpayPaymentService razorpayPaymentService;

    // =========================================================
    // CREATE RAZORPAY ORDER
    // =========================================================

    @PostMapping("/invoices/{invoiceId}/order")
    public ResponseEntity<RazorpayOrderResponse> createOrder(
            @PathVariable Long invoiceId,
            Authentication authentication) {

        return ResponseEntity.ok(
                razorpayPaymentService.createCustomerOrder(
                        invoiceId,
                        authentication.getName()
                )
        );
    }

    // =========================================================
    // VERIFY RAZORPAY PAYMENT
    // =========================================================

    @PostMapping("/invoices/{invoiceId}/verify")
    public ResponseEntity<RazorpayPaymentResponse> verifyPayment(
            @PathVariable Long invoiceId,
            @Valid @RequestBody VerifyRazorpayPaymentRequest request,
            Authentication authentication) {

        if (!invoiceId.equals(request.getInvoiceId())) {
            throw new RuntimeException(
                    "Invoice ID in URL and request body must match"
            );
        }

        return ResponseEntity.ok(
                razorpayPaymentService.verifyCustomerPayment(
                        request,
                        authentication.getName()
                )
        );
    }
}