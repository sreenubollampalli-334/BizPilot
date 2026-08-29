package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class PaymentReminderResponse {

    private Long invoiceId;

    private String invoiceNumber;

    private Long customerId;

    private String customerName;

    private LocalDate dueDate;

    private BigDecimal invoiceAmount;

    private BigDecimal paidAmount;

    private BigDecimal outstandingAmount;

    private String reminderType;

    private String severity;

    private Long days;

    private String message;
}