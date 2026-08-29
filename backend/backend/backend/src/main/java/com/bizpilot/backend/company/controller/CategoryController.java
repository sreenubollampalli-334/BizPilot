package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CategoryResponse;
import com.bizpilot.backend.company.dto.CreateCategoryRequest;
import com.bizpilot.backend.company.dto.UpdateCategoryRequest;
import com.bizpilot.backend.company.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/categories")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class CategoryController {

    private final CategoryService categoryService;

    @Operation(summary = "Create category")
    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateCategoryRequest request,
            org.springframework.security.core.Authentication authentication) {

        CategoryResponse response =
                categoryService.createCategory(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(summary = "Get all categories")
    @GetMapping
    public ResponseEntity<List<CategoryResponse>> getCategories(
            @PathVariable Long companyId,
            org.springframework.security.core.Authentication authentication) {

        return ResponseEntity.ok(
                categoryService.getCategories(
                        companyId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Get category by ID")
    @GetMapping("/{categoryId}")
    public ResponseEntity<CategoryResponse> getCategory(
            @PathVariable Long companyId,
            @PathVariable Long categoryId,
            org.springframework.security.core.Authentication authentication) {

        return ResponseEntity.ok(
                categoryService.getCategory(
                        companyId,
                        categoryId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Update category")
    @PutMapping("/{categoryId}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long companyId,
            @PathVariable Long categoryId,
            @Valid @RequestBody UpdateCategoryRequest request,
            org.springframework.security.core.Authentication authentication) {

        return ResponseEntity.ok(
                categoryService.updateCategory(
                        companyId,
                        categoryId,
                        request,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Deactivate category")
    @PatchMapping("/{categoryId}/deactivate")
    public ResponseEntity<CategoryResponse> deactivateCategory(
            @PathVariable Long companyId,
            @PathVariable Long categoryId,
            org.springframework.security.core.Authentication authentication) {

        return ResponseEntity.ok(
                categoryService.deactivateCategory(
                        companyId,
                        categoryId,
                        authentication.getName()
                )
        );
    }

    @Operation(summary = "Reactivate category")
    @PatchMapping("/{categoryId}/reactivate")
    public ResponseEntity<CategoryResponse> reactivateCategory(
            @PathVariable Long companyId,
            @PathVariable Long categoryId,
            org.springframework.security.core.Authentication authentication) {

        return ResponseEntity.ok(
                categoryService.reactivateCategory(
                        companyId,
                        categoryId,
                        authentication.getName()
                )
        );
    }
}