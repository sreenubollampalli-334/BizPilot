package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProjectMemberRequest {

    @NotBlank(message = "Project role is required")
    @Size(
            max = 50,
            message = "Project role cannot exceed 50 characters"
    )
    private String role;
}