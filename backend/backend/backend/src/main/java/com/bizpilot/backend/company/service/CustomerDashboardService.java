package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CustomerDashboardResponse;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerDashboardService {

    private final UserRepository userRepository;

    private final SalesOrderRepository salesOrderRepository;

    private final InvoiceRepository invoiceRepository;


    // ==========================================
    // CUSTOMER DASHBOARD
    // ==========================================

    @Transactional(readOnly = true)
    public CustomerDashboardResponse getDashboard(
            String email
    ) {

        // ======================================
        // FIND USER
        // ======================================

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );


        // ======================================
        // FIND CUSTOMER
        // ======================================

        Customer customer =
                user.getCustomer();

        if (customer == null) {

            throw new RuntimeException(
                    "Customer account is not linked to a customer"
            );
        }


        // ======================================
        // ORDER COUNTS
        // ======================================

        int totalOrders =
                (int)
                        salesOrderRepository
                                .countByCustomer(customer);


        int pendingOrders =
                (int)
                        salesOrderRepository
                                .countByCustomerAndStatusIn(
                                        customer,
                                        List.of(
                                                SalesOrderStatus.DRAFT,
                                                SalesOrderStatus.CONFIRMED
                                        )
                                );


        // ======================================
        // INVOICE COUNTS
        // ======================================

        int totalInvoices =
                (int)
                        invoiceRepository
                                .countByCustomer(customer);


        int pendingInvoices =
                (int)
                        invoiceRepository
                                .countByCustomerAndPaymentStatusIn(
                                        customer,
                                        List.of(
                                                PaymentStatus.UNPAID,
                                                PaymentStatus.PARTIALLY_PAID
                                        )
                                );


        // ======================================
        // OUTSTANDING
        // ======================================

        BigDecimal outstanding =
                invoiceRepository
                        .getOutstandingAmount(
                                customer
                        );


        if (outstanding == null) {
            outstanding = BigDecimal.ZERO;
        }


        // ======================================
        // RECENT ORDERS
        // ======================================

        List<SalesOrder> orders =
                salesOrderRepository
                        .findByCustomerOrderByOrderDateDesc(
                                customer,
                                PageRequest.of(0, 5)
                        );


        List<CustomerDashboardResponse.CustomerOrderSummary>
                recentOrders =
                orders.stream()
                        .map(order ->
                                CustomerDashboardResponse
                                        .CustomerOrderSummary
                                        .builder()
                                        .id(order.getId())
                                        .orderNumber(
                                                order.getOrderNumber()
                                        )
                                        .status(
                                                order.getStatus()
                                                        .name()
                                        )
                                        .grandTotal(
                                                order.getGrandTotal()
                                        )
                                        .build()
                        )
                        .toList();


        // ======================================
        // RECENT INVOICES
        // ======================================

        List<Invoice> invoices =
                invoiceRepository
                        .findByCustomerOrderByInvoiceDateDesc(
                                customer,
                                PageRequest.of(0, 5)
                        );


        List<CustomerDashboardResponse.CustomerInvoiceSummary>
                recentInvoices =
                invoices.stream()
                        .map(invoice ->
                                CustomerDashboardResponse
                                        .CustomerInvoiceSummary
                                        .builder()
                                        .id(invoice.getId())
                                        .invoiceNumber(
                                                invoice.getInvoiceNumber()
                                        )
                                        .status(
                                                invoice.getStatus()
                                                        .name()
                                        )
                                        .paymentStatus(
                                                invoice.getPaymentStatus()
                                                        .name()
                                        )
                                        .grandTotal(
                                                invoice.getGrandTotal()
                                        )
                                        .build()
                        )
                        .toList();


        // ======================================
        // RESPONSE
        // ======================================

        return CustomerDashboardResponse
                .builder()

                .customerId(
                        customer.getId()
                )

                .customerName(
                        customer.getName()
                )

                .businessName(
                        customer.getBusinessName()
                )

                .email(
                        customer.getEmail()
                )

                .totalOrders(
                        totalOrders
                )

                .pendingOrders(
                        pendingOrders
                )

                .totalInvoices(
                        totalInvoices
                )

                .pendingInvoices(
                        pendingInvoices
                )

                .totalOutstanding(
                        outstanding
                )

                .recentOrders(
                        recentOrders
                )

                .recentInvoices(
                        recentInvoices
                )

                .build();
    }
}