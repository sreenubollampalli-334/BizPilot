package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class AuditLogResponse {

    private Long id;

    private Long companyId;

    private String action;

    private String entityType;

    private Long entityId;

    private String description;

    private String performedBy;

    private LocalDateTime createdAt;
}