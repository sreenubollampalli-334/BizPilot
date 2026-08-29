package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreatePurchaseRequest;
import com.bizpilot.backend.company.dto.PurchaseResponse;
import com.bizpilot.backend.company.dto.UpdatePurchaseRequest;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.PurchaseStatus;
import com.bizpilot.backend.company.service.PurchaseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/purchases")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class PurchaseController {

    private final PurchaseService purchaseService;

    @Operation(summary = "Create purchase")
    @PostMapping
    public ResponseEntity<PurchaseResponse> createPurchase(
            @PathVariable Long companyId,
            @Valid @RequestBody CreatePurchaseRequest request,
            Authentication authentication) {

        PurchaseResponse response =
                purchaseService.createPurchase(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "Get purchases")
    @GetMapping
    public ResponseEntity<List<PurchaseResponse>> getPurchases(
            @PathVariable Long companyId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) PurchaseStatus status,
            @RequestParam(required = false) PaymentStatus paymentStatus,
            @RequestParam(required = false) Long vendorId,
            Authentication authentication) {

        return ResponseEntity.ok(
                purchaseService.getPurchases(
                        companyId,
                        authentication.getName(),
                        search,
                        status,
                        paymentStatus,
                        vendorId
                )
        );
    }

    @Operation(summary = "Get purchase by ID")
    @GetMapping("/{purchaseId}")
    public ResponseEntity<PurchaseResponse> getPurchase(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            Authentication authentication) {

        return ResponseEntity.ok(
                purchaseService.getPurchase(
                        companyId,
                        purchaseId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Update draft purchase")
    @PutMapping("/{purchaseId}")
    public ResponseEntity<PurchaseResponse> updatePurchase(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            @Valid @RequestBody UpdatePurchaseRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                purchaseService.updatePurchase(
                        companyId,
                        purchaseId,
                        request,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Order purchase")
    @PostMapping("/{purchaseId}/order")
    public ResponseEntity<PurchaseResponse> orderPurchase(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            Authentication authentication) {

        return ResponseEntity.ok(
                purchaseService.orderPurchase(
                        companyId,
                        purchaseId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Cancel purchase")
    @PostMapping("/{purchaseId}/cancel")
    public ResponseEntity<PurchaseResponse> cancelPurchase(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            Authentication authentication) {

        return ResponseEntity.ok(
                purchaseService.cancelPurchase(
                        companyId,
                        purchaseId,
                        authentication.getName()
                )
        );
    }
    @Operation(summary = "Receive purchase")
    @PostMapping("/{purchaseId}/receive")
    public ResponseEntity<PurchaseResponse> receivePurchase(
            @PathVariable Long companyId,
            @PathVariable Long purchaseId,
            Authentication authentication) {

        return ResponseEntity.ok(
                purchaseService.receivePurchase(
                        companyId,
                        purchaseId,
                        authentication.getName()
                )
        );
    }
}