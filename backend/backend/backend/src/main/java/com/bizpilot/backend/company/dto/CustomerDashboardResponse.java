package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class CustomerDashboardResponse {

    private Long customerId;

    private String customerName;

    private String businessName;

    private String email;

    private int totalOrders;

    private int pendingOrders;

    private int totalInvoices;

    private int pendingInvoices;

    private BigDecimal totalOutstanding;

    private List<CustomerOrderSummary> recentOrders;

    private List<CustomerInvoiceSummary> recentInvoices;


    // ==========================================
    // RECENT ORDER
    // ==========================================

    @Getter
    @Builder
    public static class CustomerOrderSummary {

        private Long id;

        private String orderNumber;

        private String status;

        private BigDecimal grandTotal;
    }


    // ==========================================
    // RECENT INVOICE
    // ==========================================

    @Getter
    @Builder
    public static class CustomerInvoiceSummary {

        private Long id;

        private String invoiceNumber;

        private String status;

        private String paymentStatus;

        private BigDecimal grandTotal;
    }
}