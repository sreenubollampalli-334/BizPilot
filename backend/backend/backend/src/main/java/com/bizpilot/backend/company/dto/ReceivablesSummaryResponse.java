package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class ReceivablesSummaryResponse {

    private BigDecimal totalReceivables;

    private BigDecimal unpaidAmount;

    private BigDecimal partiallyPaidAmount;

    private BigDecimal overdueAmount;

    private long totalInvoices;

    private long overdueInvoices;
}