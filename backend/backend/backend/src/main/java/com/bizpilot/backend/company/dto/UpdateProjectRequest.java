package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class UpdateProjectRequest {

    @Size(
            max = 150,
            message = "Project name cannot exceed 150 characters"
    )
    private String name;

    @Size(
            max = 500,
            message = "Description cannot exceed 500 characters"
    )
    private String description;

    private LocalDate startDate;

    private LocalDate endDate;
}