package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.OrderStatusResponse;
import com.bizpilot.backend.company.service.ManagerOrderStatusService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/manager/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ManagerOrderStatusController {

    private final ManagerOrderStatusService orderStatusService;


    @Operation(
            summary = "Get manager order status overview"
    )
    @GetMapping("/order-status")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<OrderStatusResponse>
    getOrderStatus(
            Authentication authentication
    ) {

        OrderStatusResponse response =
                orderStatusService.getOrderStatus(
                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }
}