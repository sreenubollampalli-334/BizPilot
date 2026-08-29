package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateEmployeeRequest {

    @NotBlank(message = "Employee code is required")
    @Size(max = 50, message = "Employee code cannot exceed 50 characters")
    private String employeeCode;

    @NotBlank(message = "User email is required")
    @Email(message = "Please provide a valid user email")
    private String email;

    private Long departmentId;

    @Size(max = 100, message = "Designation cannot exceed 100 characters")
    private String designation;

    private LocalDate joiningDate;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Salary cannot be negative"
    )
    private BigDecimal salary;

    private Long reportingManagerId;
}