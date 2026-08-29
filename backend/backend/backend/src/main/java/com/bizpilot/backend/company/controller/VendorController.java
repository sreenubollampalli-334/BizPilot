package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateVendorRequest;
import com.bizpilot.backend.company.dto.UpdateVendorRequest;
import com.bizpilot.backend.company.dto.VendorResponse;
import com.bizpilot.backend.company.enums.VendorStatus;
import com.bizpilot.backend.company.enums.VendorType;
import com.bizpilot.backend.company.service.VendorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/vendors")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class VendorController {

    private final VendorService vendorService;

    @Operation(summary = "Create vendor")
    @PostMapping
    public ResponseEntity<VendorResponse> createVendor(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateVendorRequest request,
            Authentication authentication) {

        VendorResponse response =
                vendorService.createVendor(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "Get vendors")
    @GetMapping
    public ResponseEntity<List<VendorResponse>> getVendors(
            @PathVariable Long companyId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) VendorStatus status,
            @RequestParam(required = false) VendorType vendorType,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.getVendors(
                        companyId,
                        authentication.getName(),
                        search,
                        status,
                        vendorType
                )
        );
    }

    @Operation(summary = "Get vendor by ID")
    @GetMapping("/{vendorId}")
    public ResponseEntity<VendorResponse> getVendor(
            @PathVariable Long companyId,
            @PathVariable Long vendorId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.getVendor(
                        companyId,
                        vendorId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Update vendor")
    @PutMapping("/{vendorId}")
    public ResponseEntity<VendorResponse> updateVendor(
            @PathVariable Long companyId,
            @PathVariable Long vendorId,
            @Valid @RequestBody UpdateVendorRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.updateVendor(
                        companyId,
                        vendorId,
                        request,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Deactivate vendor")
    @PatchMapping("/{vendorId}/deactivate")
    public ResponseEntity<VendorResponse> deactivateVendor(
            @PathVariable Long companyId,
            @PathVariable Long vendorId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.deactivateVendor(
                        companyId,
                        vendorId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Reactivate vendor")
    @PatchMapping("/{vendorId}/reactivate")
    public ResponseEntity<VendorResponse> reactivateVendor(
            @PathVariable Long companyId,
            @PathVariable Long vendorId,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.reactivateVendor(
                        companyId,
                        vendorId,
                        authentication.getName()
                )
        );
    }
}