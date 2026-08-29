package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CustomerDashboardResponse;
import com.bizpilot.backend.company.service.CustomerDashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/customer/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerDashboardController {

    private final CustomerDashboardService
            customerDashboardService;


    // ==========================================
    // GET CUSTOMER DASHBOARD
    // ==========================================

    @Operation(
            summary = "Get customer dashboard"
    )
    @GetMapping
    public ResponseEntity<CustomerDashboardResponse>
    getDashboard(
            Authentication authentication
    ) {

        if (
                authentication == null ||
                        !authentication.isAuthenticated()
        ) {

            return ResponseEntity
                    .status(
                            HttpStatus.UNAUTHORIZED
                    )
                    .build();
        }


        CustomerDashboardResponse response =
                customerDashboardService
                        .getDashboard(
                                authentication.getName()
                        );


        return ResponseEntity.ok(
                response
        );
    }
}