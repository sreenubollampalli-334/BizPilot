package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CustomerProfileResponse;
import com.bizpilot.backend.company.dto.UpdateCustomerProfileRequest;
import com.bizpilot.backend.company.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class CustomerProfileController {

    private final CustomerService customerService;

    // =========================================================
    // GET MY PROFILE
    // =========================================================

    @Operation(
            summary = "Get logged-in customer profile"
    )
    @GetMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerProfileResponse> getMyProfile(
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.getMyProfile(
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // UPDATE MY PROFILE
    // =========================================================

    @Operation(
            summary = "Update logged-in customer profile"
    )
    @PutMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerProfileResponse> updateMyProfile(
            @Valid
            @RequestBody
            UpdateCustomerProfileRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.updateMyProfile(
                        request,
                        authentication.getName()
                )
        );
    }
}