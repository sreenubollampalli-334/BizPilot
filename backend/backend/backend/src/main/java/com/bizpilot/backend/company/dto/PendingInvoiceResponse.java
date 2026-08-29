package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class PendingInvoiceResponse {

    private Long id;

    private String invoiceNumber;

    private String customerName;

    private LocalDate invoiceDate;

    private LocalDate dueDate;

    private BigDecimal grandTotal;

    private BigDecimal outstandingAmount;

    private String status;

    private String paymentStatus;
}