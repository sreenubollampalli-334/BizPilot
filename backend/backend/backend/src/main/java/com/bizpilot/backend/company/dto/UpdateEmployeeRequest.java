package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class UpdateEmployeeRequest {

    private Long departmentId;

    @Size(max = 100)
    private String designation;

    private LocalDate joiningDate;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Salary cannot be negative"
    )
    private BigDecimal salary;

    private Long reportingManagerId;

    private String status;
}