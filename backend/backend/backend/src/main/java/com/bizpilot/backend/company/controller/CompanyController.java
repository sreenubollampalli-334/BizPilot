package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CompanyResponse;
import com.bizpilot.backend.company.dto.CreateCompanyRequest;
import com.bizpilot.backend.company.dto.UpdateCompanyRequest;
import com.bizpilot.backend.company.service.CompanyService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('OWNER')")
public class CompanyController {

    private final CompanyService companyService;


    // ==========================================
    // CREATE COMPANY
    // ==========================================

    @Operation(
            summary = "Create a new company"
    )
    @PostMapping
    public ResponseEntity<CompanyResponse> createCompany(

            @Valid
            @RequestBody
            CreateCompanyRequest request,

            Authentication authentication
    ) {

        CompanyResponse response =
                companyService.createCompany(
                        request,
                        authentication.getName()
                );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(response);
    }


    // ==========================================
    // GET COMPANY SETTINGS
    // ==========================================

    @Operation(
            summary = "Get company settings"
    )
    @GetMapping("/{companyId}")
    public ResponseEntity<CompanyResponse> getCompany(

            @PathVariable Long companyId,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                companyService.getCompany(
                        companyId,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // UPDATE COMPANY SETTINGS
    // ==========================================

    @Operation(
            summary = "Update company settings"
    )
    @PutMapping("/{companyId}")
    public ResponseEntity<CompanyResponse> updateCompany(

            @PathVariable Long companyId,

            @Valid
            @RequestBody
            UpdateCompanyRequest request,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                companyService.updateCompany(
                        companyId,
                        request,
                        authentication.getName()
                )
        );
    }
}