package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateTeamMemberRequest {

    @NotBlank(message = "Role is required")
    private String role;
}