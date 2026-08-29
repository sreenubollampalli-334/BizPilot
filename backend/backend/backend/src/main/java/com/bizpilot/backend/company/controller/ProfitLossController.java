package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.ProfitLossResponse;
import com.bizpilot.backend.company.service.ProfitLossService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/profit-loss"
)
@RequiredArgsConstructor
public class ProfitLossController {

    private final ProfitLossService profitLossService;


    @GetMapping
    public ResponseEntity<ProfitLossResponse>
    getProfitLoss(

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
                profitLossService.getProfitLoss(
                        companyId,
                        startDate,
                        endDate,
                        authentication.getName()
                )
        );
    }


    @GetMapping("/current-month")
    public ResponseEntity<ProfitLossResponse>
    getCurrentMonth(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                profitLossService.getCurrentMonth(
                        companyId,
                        authentication.getName()
                )
        );
    }


    @GetMapping("/current-year")
    public ResponseEntity<ProfitLossResponse>
    getCurrentYear(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                profitLossService.getCurrentYear(
                        companyId,
                        authentication.getName()
                )
        );
    }
}