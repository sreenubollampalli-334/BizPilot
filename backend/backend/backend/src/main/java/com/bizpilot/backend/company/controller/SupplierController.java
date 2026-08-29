package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateSupplierRequest;
import com.bizpilot.backend.company.dto.SupplierResponse;
import com.bizpilot.backend.company.dto.UpdateSupplierRequest;
import com.bizpilot.backend.company.service.SupplierService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/suppliers"
)
@RequiredArgsConstructor
public class SupplierController {


    private final SupplierService supplierService;


    // ==========================================
    // CREATE SUPPLIER
    // ==========================================

    @PostMapping
    public ResponseEntity<SupplierResponse> createSupplier(

            @PathVariable Long companyId,

            @Valid
            @RequestBody
            CreateSupplierRequest request,

            Authentication authentication

    ) {

        SupplierResponse response =
                supplierService.createSupplier(
                        companyId,
                        request,
                        authentication.getName()
                );


        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // GET ALL SUPPLIERS
    // ==========================================

    @GetMapping
    public ResponseEntity<List<SupplierResponse>> getSuppliers(

            @PathVariable Long companyId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.getSuppliers(
                        companyId,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // GET ACTIVE SUPPLIERS
    // ==========================================

    @GetMapping("/active")
    public ResponseEntity<List<SupplierResponse>> getActiveSuppliers(

            @PathVariable Long companyId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.getActiveSuppliers(
                        companyId,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // SEARCH
    // ==========================================

    @GetMapping("/search")
    public ResponseEntity<List<SupplierResponse>> searchSuppliers(

            @PathVariable Long companyId,

            @RequestParam(required = false)
            String name,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.searchSuppliers(
                        companyId,
                        name,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // GET SINGLE SUPPLIER
    // ==========================================

    @GetMapping("/{supplierId}")
    public ResponseEntity<SupplierResponse> getSupplier(

            @PathVariable Long companyId,

            @PathVariable Long supplierId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.getSupplier(
                        companyId,
                        supplierId,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // UPDATE
    // ==========================================

    @PutMapping("/{supplierId}")
    public ResponseEntity<SupplierResponse> updateSupplier(

            @PathVariable Long companyId,

            @PathVariable Long supplierId,

            @Valid
            @RequestBody
            UpdateSupplierRequest request,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.updateSupplier(
                        companyId,
                        supplierId,
                        request,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // DEACTIVATE
    // ==========================================

    @PatchMapping("/{supplierId}/deactivate")
    public ResponseEntity<SupplierResponse> deactivateSupplier(

            @PathVariable Long companyId,

            @PathVariable Long supplierId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.deactivateSupplier(
                        companyId,
                        supplierId,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // ACTIVATE
    // ==========================================

    @PatchMapping("/{supplierId}/activate")
    public ResponseEntity<SupplierResponse> activateSupplier(

            @PathVariable Long companyId,

            @PathVariable Long supplierId,

            Authentication authentication

    ) {

        return ResponseEntity.ok(
                supplierService.activateSupplier(
                        companyId,
                        supplierId,
                        authentication.getName()
                )
        );
    }
}