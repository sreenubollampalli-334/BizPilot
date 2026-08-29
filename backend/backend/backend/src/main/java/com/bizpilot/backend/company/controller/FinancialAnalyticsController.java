package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.FinancialAnalyticsResponse;
import com.bizpilot.backend.company.service.FinancialAnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/financial-analytics"
)
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class FinancialAnalyticsController {

    private final FinancialAnalyticsService analyticsService;


    // =========================================================
    // FINANCIAL ANALYTICS
    // =========================================================

    @Operation(
            summary = "Get financial analytics"
    )
    @GetMapping
    public ResponseEntity<FinancialAnalyticsResponse> getAnalytics(

            @PathVariable Long companyId,

            @RequestParam
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate endDate,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                analyticsService.getAnalytics(
                        companyId,
                        startDate,
                        endDate,
                        authentication.getName()
                )
        );
    }
}