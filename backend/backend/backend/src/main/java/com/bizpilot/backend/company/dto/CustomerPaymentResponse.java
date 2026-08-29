package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PaymentMethod;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class CustomerPaymentResponse {

    private Long id;

    private Long companyId;

    private Long invoiceId;

    private String invoiceNumber;

    private Long customerId;

    private String customerName;

    private String paymentNumber;

    private LocalDate paymentDate;

    private BigDecimal amount;

    private PaymentMethod paymentMethod;

    private String referenceNumber;

    private String notes;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}