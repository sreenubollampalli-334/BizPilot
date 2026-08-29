package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.ManagerDashboardResponse;
import com.bizpilot.backend.company.service.ManagerDashboardService;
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
public class ManagerDashboardController {

    private final ManagerDashboardService managerDashboardService;


    @Operation(
            summary = "Get Manager Dashboard"
    )
    @GetMapping
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<ManagerDashboardResponse>
    getDashboard(
            Authentication authentication
    ) {

        ManagerDashboardResponse response =
                managerDashboardService.getDashboard(
                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }
}