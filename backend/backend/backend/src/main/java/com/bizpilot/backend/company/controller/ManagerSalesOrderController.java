package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.ManagerSalesOrderResponse;
import com.bizpilot.backend.company.dto.SalesOrderStatusSummaryResponse;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.service.ManagerSalesOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/sales-orders")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ManagerSalesOrderController {

    private final ManagerSalesOrderService
            managerSalesOrderService;


    // =========================================================
    // ALL ORDERS
    // =========================================================

    @Operation(
            summary = "Get manager sales orders"
    )
    @GetMapping
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<
            List<ManagerSalesOrderResponse>
            >
    getOrders(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                managerSalesOrderService.getOrders(
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // STATUS SUMMARY
    // =========================================================

    @Operation(
            summary = "Get sales order status summary"
    )
    @GetMapping("/summary")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<
            SalesOrderStatusSummaryResponse
            >
    getSummary(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                managerSalesOrderService
                        .getStatusSummary(
                                authentication.getName()
                        )
        );
    }


    // =========================================================
    // FILTER BY STATUS
    // =========================================================

    @Operation(
            summary = "Get sales orders by status"
    )
    @GetMapping("/status/{status}")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<
            List<ManagerSalesOrderResponse>
            >
    getByStatus(
            @PathVariable SalesOrderStatus status,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                managerSalesOrderService
                        .getOrdersByStatus(
                                authentication.getName(),
                                status
                        )
        );
    }
}