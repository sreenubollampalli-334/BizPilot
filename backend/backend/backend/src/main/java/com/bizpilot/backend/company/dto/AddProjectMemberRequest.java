package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddProjectMemberRequest {

    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    @Size(
            max = 50,
            message = "Project role cannot exceed 50 characters"
    )
    private String role;
}