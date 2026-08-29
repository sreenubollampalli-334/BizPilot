package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.SalesPerformanceResponse;
import com.bizpilot.backend.company.service.ManagerSalesPerformanceService;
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
public class ManagerSalesPerformanceController {

    private final ManagerSalesPerformanceService
            salesPerformanceService;


    @Operation(
            summary = "Get manager sales performance"
    )
    @GetMapping("/sales-performance")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<SalesPerformanceResponse>
    getSalesPerformance(
            Authentication authentication
    ) {

        SalesPerformanceResponse response =
                salesPerformanceService
                        .getSalesPerformance(
                                authentication.getName()
                        );

        return ResponseEntity.ok(response);
    }
}