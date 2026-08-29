package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class EmployeeResponse {

    private Long id;

    private String employeeCode;

    private Long userId;

    private String name;

    private String email;

    private String phone;

    private Long companyId;

    private Long departmentId;

    private String departmentName;

    private String designation;

    private LocalDate joiningDate;

    private BigDecimal salary;

    private Long reportingManagerId;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}