package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class ReceivableInvoiceResponse {

    private Long id;

    private String invoiceNumber;

    private String customerName;

    private LocalDate invoiceDate;

    private LocalDate dueDate;

    private BigDecimal amount;

    private String invoiceStatus;

    private String paymentStatus;

    private boolean overdue;
}