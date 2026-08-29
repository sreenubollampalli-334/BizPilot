package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateDepartmentRequest;
import com.bizpilot.backend.company.dto.DepartmentResponse;
import com.bizpilot.backend.company.dto.UpdateDepartmentRequest;
import com.bizpilot.backend.company.service.DepartmentService;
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
@RequestMapping("/api/companies/{companyId}/departments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class DepartmentController {

    private final DepartmentService departmentService;

    @Operation(
            summary = "Create department",
            description = "Creates a department for the company"
    )
    @PostMapping
    public ResponseEntity<DepartmentResponse> createDepartment(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateDepartmentRequest request,
            Authentication authentication) {

        DepartmentResponse response =
                departmentService.createDepartment(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(
            summary = "Get company departments",
            description = "Returns all active departments of the company"
    )
    @GetMapping
    public ResponseEntity<List<DepartmentResponse>> getDepartments(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                departmentService.getDepartments(
                        companyId,
                        authentication.getName()
                )
        );
    }
    @PutMapping("/{departmentId}")
    public ResponseEntity<DepartmentResponse> updateDepartment(
            @PathVariable Long companyId,
            @PathVariable Long departmentId,
            @Valid @RequestBody UpdateDepartmentRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                departmentService.updateDepartment(
                        companyId,
                        departmentId,
                        request,
                        authentication.getName()
                )
        );
    }
    @DeleteMapping("/{departmentId}")
    public ResponseEntity<Void> deleteDepartment(
            @PathVariable Long companyId,
            @PathVariable Long departmentId,
            Authentication authentication) {

        departmentService.deleteDepartment(
                companyId,
                departmentId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
    @PostMapping("/{departmentId}/reactivate")
    public ResponseEntity<DepartmentResponse> reactivateDepartment(
            @PathVariable Long companyId,
            @PathVariable Long departmentId,
            Authentication authentication) {

        return ResponseEntity.ok(
                departmentService.reactivateDepartment(
                        companyId,
                        departmentId,
                        authentication.getName()
                )
        );
    }
}