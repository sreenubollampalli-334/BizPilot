package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class BusinessAlertResponse {

    private String type;

    private String severity;

    private String title;

    private String message;

    private Long count;

    private BigDecimal amount;

    private Long referenceId;

    private String referenceNumber;

    private String customerName;

    private String productName;

    private String createdAt;
}