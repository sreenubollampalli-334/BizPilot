package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreatePurchaseOrderRequest;
import com.bizpilot.backend.company.dto.PurchaseOrderResponse;
import com.bizpilot.backend.company.enums.PurchaseOrderStatus;
import com.bizpilot.backend.company.service.PurchaseOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/purchase-orders"
)
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;


    // =====================================================
    // CREATE
    // =====================================================

    @PostMapping
    public ResponseEntity<PurchaseOrderResponse> createPurchaseOrder(

            @PathVariable Long companyId,

            @Valid
            @RequestBody
            CreatePurchaseOrderRequest request,

            Authentication authentication

    ) {

        PurchaseOrderResponse response =
                purchaseOrderService.createPurchaseOrder(
                        companyId,
                        request,
                        authentication.getName()
                );


        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // =====================================================
    // GET ALL
    // =====================================================

    @GetMapping
    public ResponseEntity<List<PurchaseOrderResponse>> getPurchaseOrders(

            @PathVariable Long companyId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrders(
                        companyId,
                        authentication.getName()
                )
        );
    }


    // =====================================================
    // GET SINGLE
    // =====================================================

    @GetMapping("/{purchaseOrderId}")
    public ResponseEntity<PurchaseOrderResponse> getPurchaseOrder(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrder(
                        companyId,
                        purchaseOrderId,
                        authentication.getName()
                )
        );
    }


    // =====================================================
    // GET BY SUPPLIER
    // =====================================================

    @GetMapping("/supplier/{supplierId}")
    public ResponseEntity<List<PurchaseOrderResponse>>
    getSupplierPurchaseOrders(

            @PathVariable Long companyId,

            @PathVariable Long supplierId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService
                        .getSupplierPurchaseOrders(
                                companyId,
                                supplierId,
                                authentication.getName()
                        )
        );
    }


    // =====================================================
    // GET BY STATUS
    // =====================================================

    @GetMapping("/status/{status}")
    public ResponseEntity<List<PurchaseOrderResponse>>
    getByStatus(

            @PathVariable Long companyId,

            @PathVariable PurchaseOrderStatus status,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService.getByStatus(
                        companyId,
                        status,
                        authentication.getName()
                )
        );
    }


    // =====================================================
    // CONFIRM
    // =====================================================

    @PostMapping("/{purchaseOrderId}/confirm")
    public ResponseEntity<PurchaseOrderResponse>
    confirmPurchaseOrder(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService
                        .confirmPurchaseOrder(
                                companyId,
                                purchaseOrderId,
                                authentication.getName()
                        )
        );
    }


    // =====================================================
    // RECEIVE
    // =====================================================

    @PostMapping("/{purchaseOrderId}/receive")
    public ResponseEntity<PurchaseOrderResponse>
    receivePurchaseOrder(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService
                        .receivePurchaseOrder(
                                companyId,
                                purchaseOrderId,
                                authentication.getName()
                        )
        );
    }


    // =====================================================
    // CANCEL
    // =====================================================

    @PostMapping("/{purchaseOrderId}/cancel")
    public ResponseEntity<PurchaseOrderResponse>
    cancelPurchaseOrder(

            @PathVariable Long companyId,

            @PathVariable Long purchaseOrderId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                purchaseOrderService
                        .cancelPurchaseOrder(
                                companyId,
                                purchaseOrderId,
                                authentication.getName()
                        )
        );
    }
}