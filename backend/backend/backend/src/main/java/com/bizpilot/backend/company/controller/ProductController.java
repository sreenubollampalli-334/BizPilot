package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateProductRequest;
import com.bizpilot.backend.company.dto.ProductResponse;
import com.bizpilot.backend.company.dto.UpdateProductRequest;
import com.bizpilot.backend.company.service.ProductService;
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
@RequestMapping("/api/companies/{companyId}/products")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ProductController {

    private final ProductService productService;

    @Operation(summary = "Create product")
    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateProductRequest request,
            Authentication authentication) {

        ProductResponse response =
                productService.createProduct(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "Get all products")
    @GetMapping
    public ResponseEntity<List<ProductResponse>> getProducts(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.getProducts(
                        companyId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Get product by ID")
    @GetMapping("/{productId}")
    public ResponseEntity<ProductResponse> getProduct(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.getProduct(
                        companyId,
                        productId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Update product")
    @PutMapping("/{productId}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            @Valid @RequestBody UpdateProductRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.updateProduct(
                        companyId,
                        productId,
                        request,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Deactivate product")
    @PatchMapping("/{productId}/deactivate")
    public ResponseEntity<ProductResponse> deactivateProduct(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.deactivateProduct(
                        companyId,
                        productId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Reactivate product")
    @PatchMapping("/{productId}/reactivate")
    public ResponseEntity<ProductResponse> reactivateProduct(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
                productService.reactivateProduct(
                        companyId,
                        productId,
                        authentication.getName()
                )
        );
    }
}