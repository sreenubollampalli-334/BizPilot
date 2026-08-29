package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class ProjectResponse {

    private Long id;

    private String name;

    private String description;

    private Long companyId;

    private LocalDate startDate;

    private LocalDate endDate;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}