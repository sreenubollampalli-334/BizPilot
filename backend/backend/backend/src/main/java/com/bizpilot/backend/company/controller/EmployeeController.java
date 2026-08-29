package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateEmployeeRequest;
import com.bizpilot.backend.company.dto.EmployeeResponse;
import com.bizpilot.backend.company.dto.UpdateEmployeeRequest;
import com.bizpilot.backend.company.service.EmployeeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/companies/{companyId}/employees")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class EmployeeController {

    private final EmployeeService employeeService;

    @Operation(
            summary = "Create an employee",
            description = "Creates an employee for an active company member"
    )
    @PostMapping
    public ResponseEntity<EmployeeResponse> createEmployee(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateEmployeeRequest request,
            Authentication authentication) {

        EmployeeResponse response =
                employeeService.createEmployee(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
    @GetMapping
    public ResponseEntity<java.util.List<EmployeeResponse>> getEmployees(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.getEmployees(
                        companyId,
                        authentication.getName()
                )
        );
    }
    @GetMapping("/{employeeId}")
    public ResponseEntity<EmployeeResponse> getEmployee(
            @PathVariable Long companyId,
            @PathVariable Long employeeId,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.getEmployee(
                        companyId,
                        employeeId,
                        authentication.getName()
                )
        );
    }
    @PutMapping("/{employeeId}")
    public ResponseEntity<EmployeeResponse> updateEmployee(
            @PathVariable Long companyId,
            @PathVariable Long employeeId,
            @Valid @RequestBody UpdateEmployeeRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.updateEmployee(
                        companyId,
                        employeeId,
                        request,
                        authentication.getName()
                )
        );
    }
    @DeleteMapping("/{employeeId}")
    public ResponseEntity<Void> deleteEmployee(
            @PathVariable Long companyId,
            @PathVariable Long employeeId,
            Authentication authentication) {

        employeeService.deleteEmployee(
                companyId,
                employeeId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
    @PostMapping("/{employeeId}/reactivate")
    public ResponseEntity<EmployeeResponse> reactivateEmployee(
            @PathVariable Long companyId,
            @PathVariable Long employeeId,
            Authentication authentication) {

        return ResponseEntity.ok(
                employeeService.reactivateEmployee(
                        companyId,
                        employeeId,
                        authentication.getName()
                )
        );
    }
}