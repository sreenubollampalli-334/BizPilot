package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class SupplierPaymentSummaryResponse {

    private Long purchaseOrderId;

    private String purchaseOrderNumber;

    private Long supplierId;

    private String supplierName;

    private BigDecimal purchaseOrderTotal;

    private BigDecimal totalPaid;

    private BigDecimal outstandingAmount;

    private boolean fullyPaid;
}