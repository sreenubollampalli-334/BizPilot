package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ManagerRecentActivityResponse {

    private String type;

    private String description;

    private LocalDateTime timestamp;
}