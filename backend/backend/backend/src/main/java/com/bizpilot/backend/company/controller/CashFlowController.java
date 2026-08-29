package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CashFlowResponse;
import com.bizpilot.backend.company.service.CashFlowService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/cash-flow"
)
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class CashFlowController {

    private final CashFlowService cashFlowService;

    @GetMapping
    public ResponseEntity<CashFlowResponse> getCashFlow(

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
                cashFlowService.getCashFlow(
                        companyId,
                        startDate,
                        endDate,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/current-month")
    public ResponseEntity<CashFlowResponse>
    getCurrentMonth(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                cashFlowService.getCurrentMonth(
                        companyId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/current-year")
    public ResponseEntity<CashFlowResponse>
    getCurrentYear(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                cashFlowService.getCurrentYear(
                        companyId,
                        authentication.getName()
                )
        );
    }
}