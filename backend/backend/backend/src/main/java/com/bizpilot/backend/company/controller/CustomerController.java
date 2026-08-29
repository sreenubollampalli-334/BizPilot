package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.*;
import com.bizpilot.backend.company.enums.CustomerStatus;
import com.bizpilot.backend.company.enums.CustomerType;
import com.bizpilot.backend.company.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/customers")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('OWNER', 'ADMIN', 'MANAGER')")
@SecurityRequirement(name = "bearerAuth")
public class CustomerController {

    private final CustomerService customerService;

    @Operation(summary = "Create customer")
    @PostMapping
    public ResponseEntity<CustomerResponse> createCustomer(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateCustomerRequest request,
            Authentication authentication) {

        CustomerResponse response =
                customerService.createCustomer(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "Get customers")
    @GetMapping
    public ResponseEntity<List<CustomerResponse>> getCustomers(
            @PathVariable Long companyId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) CustomerStatus status,
            @RequestParam(required = false) CustomerType customerType,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.getCustomers(
                        companyId,
                        authentication.getName(),
                        search,
                        status,
                        customerType
                )
        );
    }

    @Operation(summary = "Get customer by ID")
    @GetMapping("/{customerId}")
    public ResponseEntity<CustomerResponse> getCustomer(
            @PathVariable Long companyId,
            @PathVariable Long customerId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.getCustomer(
                        companyId,
                        customerId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Update customer")
    @PutMapping("/{customerId}")
    public ResponseEntity<CustomerResponse> updateCustomer(
            @PathVariable Long companyId,
            @PathVariable Long customerId,
            @Valid @RequestBody UpdateCustomerRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.updateCustomer(
                        companyId,
                        customerId,
                        request,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Deactivate customer")
    @PatchMapping("/{customerId}/deactivate")
    public ResponseEntity<CustomerResponse> deactivateCustomer(
            @PathVariable Long companyId,
            @PathVariable Long customerId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.deactivateCustomer(
                        companyId,
                        customerId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Reactivate customer")
    @PatchMapping("/{customerId}/reactivate")
    public ResponseEntity<CustomerResponse> reactivateCustomer(
            @PathVariable Long companyId,
            @PathVariable Long customerId,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.reactivateCustomer(
                        companyId,
                        customerId,
                        authentication.getName()
                )
        );
    }
    // =========================================================
// CREATE CUSTOMER LOGIN ACCOUNT
// =========================================================

    @Operation(
            summary = "Create customer login account"
    )
    @PostMapping("/{customerId}/account")
    public ResponseEntity<String> createCustomerAccount(

            @PathVariable Long companyId,

            @PathVariable Long customerId,

            @Valid
            @RequestBody
            CreateCustomerAccountRequest request,

            Authentication authentication) {

        String response =
                customerService.createCustomerAccount(
                        companyId,
                        customerId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
    // =========================================================
// CUSTOMER PROFILE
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
// UPDATE CUSTOMER PROFILE
// =========================================================

    @Operation(
            summary = "Update logged-in customer profile"
    )
    @PutMapping("/profile")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerProfileResponse> updateMyProfile(
            @Valid @RequestBody UpdateCustomerProfileRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                customerService.updateMyProfile(
                        request,
                        authentication.getName()
                )
        );
    }
}