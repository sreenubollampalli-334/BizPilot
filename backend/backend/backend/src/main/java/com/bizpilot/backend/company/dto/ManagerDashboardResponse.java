package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class ManagerDashboardResponse {

    private long totalCustomers;

    private long pendingOrders;

    private long pendingInvoices;

    private long lowStockProducts;

    private long pendingPurchaseOrders;

    private BigDecimal totalSales;

    private BigDecimal totalReceivables;

    private List<ManagerRecentActivityResponse> recentActivities;
}