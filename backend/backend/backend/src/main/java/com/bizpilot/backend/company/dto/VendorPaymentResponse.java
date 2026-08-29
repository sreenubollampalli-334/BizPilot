package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PaymentMethod;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class VendorPaymentResponse {

    private Long id;

    private Long companyId;

    private String paymentNumber;

    private Long purchaseId;

    private String purchaseNumber;

    private Long vendorId;

    private String vendorName;

    private BigDecimal amount;

    private LocalDate paymentDate;

    private PaymentMethod paymentMethod;

    private String referenceNumber;

    private String notes;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}