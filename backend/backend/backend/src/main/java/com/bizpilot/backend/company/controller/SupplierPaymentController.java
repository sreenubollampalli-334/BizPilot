package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateSupplierPaymentRequest;
import com.bizpilot.backend.company.dto.SupplierPaymentResponse;
import com.bizpilot.backend.company.dto.SupplierPaymentSummaryResponse;
import com.bizpilot.backend.company.service.SupplierPaymentService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(
        "/api/companies/{companyId}"
)
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class SupplierPaymentController {


    private final SupplierPaymentService
            supplierPaymentService;


    // ==========================================
    // CREATE PAYMENT
    // ==========================================

    @PostMapping(
            "/purchase-orders/{purchaseOrderId}/payments"
    )
    public ResponseEntity<SupplierPaymentResponse>
    createPayment(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            @Valid
            @RequestBody
            CreateSupplierPaymentRequest request,

            Authentication authentication
    ) {

        if (
                !purchaseOrderId.equals(
                        request.getPurchaseOrderId()
                )
        ) {

            throw new RuntimeException(
                    "Purchase order ID in URL and request body must match"
            );
        }


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        supplierPaymentService
                                .createPayment(
                                        companyId,
                                        request,
                                        authentication
                                                .getName()
                                )
                );
    }


    // ==========================================
    // GET ALL PAYMENTS
    // ==========================================

    @GetMapping("/supplier-payments")
    public ResponseEntity<
            List<SupplierPaymentResponse>
            >
    getPayments(

            @PathVariable Long companyId,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                supplierPaymentService
                        .getPayments(
                                companyId,
                                authentication
                                        .getName()
                        )
        );
    }


    // ==========================================
    // GET SUPPLIER PAYMENTS
    // ==========================================

    @GetMapping(
            "/suppliers/{supplierId}/payments"
    )
    public ResponseEntity<
            List<SupplierPaymentResponse>
            >
    getSupplierPayments(

            @PathVariable Long companyId,

            @PathVariable Long supplierId,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                supplierPaymentService
                        .getSupplierPayments(
                                companyId,
                                supplierId,
                                authentication
                                        .getName()
                        )
        );
    }


    // ==========================================
    // GET PURCHASE ORDER PAYMENTS
    // ==========================================

    @GetMapping(
            "/purchase-orders/{purchaseOrderId}/payments"
    )
    public ResponseEntity<
            List<SupplierPaymentResponse>
            >
    getPurchaseOrderPayments(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                supplierPaymentService
                        .getPurchaseOrderPayments(
                                companyId,
                                purchaseOrderId,
                                authentication
                                        .getName()
                        )
        );
    }


    // ==========================================
    // PAYMENT SUMMARY
    // ==========================================

    @GetMapping(
            "/purchase-orders/{purchaseOrderId}/payments/summary"
    )
    public ResponseEntity<
            SupplierPaymentSummaryResponse
            >
    getPaymentSummary(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                supplierPaymentService
                        .getPaymentSummary(
                                companyId,
                                purchaseOrderId,
                                authentication
                                        .getName()
                        )
        );
    }


    // ==========================================
    // TOTAL PAID
    // ==========================================

    @GetMapping(
            "/supplier-payments/total"
    )
    public ResponseEntity<BigDecimal>
    getTotalPaid(

            @PathVariable Long companyId,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                supplierPaymentService
                        .getTotalPaid(
                                companyId,
                                authentication
                                        .getName()
                        )
        );
    }
}