package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.CategoryStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CategoryResponse {

    private Long id;

    private Long companyId;

    private String name;

    private String description;

    private CategoryStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}