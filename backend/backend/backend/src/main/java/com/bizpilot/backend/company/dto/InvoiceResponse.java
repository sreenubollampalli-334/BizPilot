package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class InvoiceResponse {

    private Long id;

    private Long companyId;

    private Long customerId;

    private String customerName;

    private Long salesOrderId;

    private String salesOrderNumber;

    private String invoiceNumber;

    private LocalDate invoiceDate;

    private LocalDate dueDate;

    private BigDecimal subtotal;

    private BigDecimal discountAmount;

    private BigDecimal taxAmount;

    private BigDecimal grandTotal;

    private InvoiceStatus status;

    private PaymentStatus paymentStatus;

    private String notes;

    private List<InvoiceItemResponse> items;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}