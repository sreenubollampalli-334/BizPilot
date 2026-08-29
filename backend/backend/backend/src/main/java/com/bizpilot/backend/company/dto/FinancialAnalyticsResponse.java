package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class FinancialAnalyticsResponse {

    private BigDecimal totalSales;

    private BigDecimal totalInvoiced;

    private BigDecimal paymentsReceived;

    private BigDecimal outstandingAmount;

    private long salesOrderCount;

    private long invoiceCount;

    private long paidInvoiceCount;

    private long unpaidInvoiceCount;

    private long partiallyPaidInvoiceCount;

    private long overdueInvoiceCount;

    private List<MonthlyFinancialResponse> monthlyData;
}