package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.SupplierPaymentMethod;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class SupplierPaymentResponse {

    private Long id;

    private Long companyId;

    private Long supplierId;

    private String supplierName;

    private Long purchaseOrderId;

    private String purchaseOrderNumber;

    private BigDecimal purchaseOrderTotal;

    private BigDecimal totalPaid;

    private BigDecimal outstandingAmount;

    private String paymentNumber;

    private LocalDate paymentDate;

    private BigDecimal amount;

    private SupplierPaymentMethod paymentMethod;

    private String referenceNumber;

    private String notes;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}