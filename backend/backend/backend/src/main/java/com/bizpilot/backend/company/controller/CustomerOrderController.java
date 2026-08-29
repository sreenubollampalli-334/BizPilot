package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.SalesOrderResponse;
import com.bizpilot.backend.company.service.SalesOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/orders")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerOrderController {

    private final SalesOrderService salesOrderService;

    // =========================================================
    // GET MY ORDERS
    // =========================================================

    @Operation(
            summary = "Get current customer's orders"
    )
    @GetMapping
    public ResponseEntity<List<SalesOrderResponse>> getMyOrders(
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.getMyOrders(
                        authentication.getName()
                )
        );
    }
    @GetMapping("/{orderId}")
    public ResponseEntity<SalesOrderResponse> getMyOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        return ResponseEntity.ok(
                salesOrderService.getMyOrder(
                        orderId,
                        authentication.getName()
                )
        );
    }
}