package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class DepartmentResponse {

    private Long id;

    private String name;

    private String description;

    private Long companyId;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}