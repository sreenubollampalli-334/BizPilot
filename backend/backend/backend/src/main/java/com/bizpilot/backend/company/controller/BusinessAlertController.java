package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.BusinessAlertResponse;
import com.bizpilot.backend.company.service.BusinessAlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/business-alerts"
)
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class BusinessAlertController {

    private final BusinessAlertService businessAlertService;


    // =====================================================
    // GET BUSINESS ALERTS
    // =====================================================

    @Operation(
            summary = "Get business alerts"
    )
    @GetMapping
    public ResponseEntity<List<BusinessAlertResponse>>
    getAlerts(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                businessAlertService.getAlerts(
                        companyId,
                        authentication.getName()
                )
        );
    }
}