package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ProjectMemberResponse {

    private Long id;

    private Long projectId;

    private Long employeeId;

    private String employeeCode;

    private String employeeName;

    private String employeeEmail;

    private String role;

    private String status;

    private LocalDateTime joinedAt;

    private LocalDateTime removedAt;
}