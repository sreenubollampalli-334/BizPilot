package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateSalesOrderRequest;
import com.bizpilot.backend.company.dto.SalesOrderResponse;
import com.bizpilot.backend.company.service.SalesOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/sales-orders")
@RequiredArgsConstructor
public class SalesOrderController {

    private final SalesOrderService salesOrderService;

    @PostMapping
    public ResponseEntity<SalesOrderResponse> createOrder(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateSalesOrderRequest request,
            Authentication authentication) {

        SalesOrderResponse response =
                salesOrderService.createOrder(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<SalesOrderResponse>> getOrders(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.getOrders(
                        companyId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<SalesOrderResponse> getOrder(
            @PathVariable Long companyId,
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.getOrder(
                        companyId,
                        orderId,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{orderId}/confirm")
    public ResponseEntity<SalesOrderResponse> confirmOrder(
            @PathVariable Long companyId,
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.confirmOrder(
                        companyId,
                        orderId,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{orderId}/deliver")
    public ResponseEntity<SalesOrderResponse> deliverOrder(
            @PathVariable Long companyId,
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.deliverOrder(
                        companyId,
                        orderId,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{orderId}/complete")
    public ResponseEntity<SalesOrderResponse> completeOrder(
            @PathVariable Long companyId,
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.completeOrder(
                        companyId,
                        orderId,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<SalesOrderResponse> cancelOrder(
            @PathVariable Long companyId,
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.cancelOrder(
                        companyId,
                        orderId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<SalesOrderResponse>> getCustomerOrders(
            @PathVariable Long companyId,
            @PathVariable Long customerId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.getCustomerOrders(
                        companyId,
                        customerId,
                        authentication.getName()
                )
        );
    }
    @PutMapping("/{orderId}")
    public ResponseEntity<SalesOrderResponse> updateOrder(
            @PathVariable Long companyId,
            @PathVariable Long orderId,
            @Valid @RequestBody CreateSalesOrderRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.updateOrder(
                        companyId,
                        orderId,
                        request,
                        authentication.getName()
                )
        );
    }
}