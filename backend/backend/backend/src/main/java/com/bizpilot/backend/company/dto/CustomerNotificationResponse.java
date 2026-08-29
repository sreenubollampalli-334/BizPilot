package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CustomerNotificationResponse {

    private Long id;

    private String type;

    private String title;

    private String message;

    private Long referenceId;

    private String referenceType;

    private boolean read;

    private LocalDateTime createdAt;

    private LocalDateTime readAt;
}