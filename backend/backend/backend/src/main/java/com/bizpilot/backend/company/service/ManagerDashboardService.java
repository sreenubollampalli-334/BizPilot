package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.ManagerDashboardResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.PurchaseOrderStatus;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CustomerRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import com.bizpilot.backend.company.repository.PurchaseOrderRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;

@Service
@RequiredArgsConstructor
public class ManagerDashboardService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final CustomerRepository customerRepository;

    private final SalesOrderRepository salesOrderRepository;

    private final InvoiceRepository invoiceRepository;

    private final ProductRepository productRepository;

    private final PurchaseOrderRepository purchaseOrderRepository;


    @Transactional(readOnly = true)
    public ManagerDashboardResponse getDashboard(
            String userEmail
    ) {

        // ==========================================
        // FIND USER
        // ==========================================

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


        // ==========================================
        // FIND ACTIVE COMPANY MEMBERSHIP
        // ==========================================

        CompanyMembership membership =
                membershipRepository
                        .findByUserAndStatus(
                                user,
                                "ACTIVE"
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Active company membership not found"
                                )
                        );


        // ==========================================
        // GET COMPANY
        // ==========================================

        Company company =
                membership.getCompany();


        // ==========================================
        // TOTAL CUSTOMERS
        // ==========================================

        long totalCustomers =
                customerRepository
                        .findByCompany(company)
                        .size();


        // ==========================================
        // PENDING ORDERS
        // ==========================================

        /*
         * CONFIRMED orders still require operational
         * handling, so we show them as pending.
         */

        long pendingOrders =
                salesOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                SalesOrderStatus.CONFIRMED
                        )
                        .size();


        // ==========================================
        // PENDING INVOICES
        // ==========================================

        /*
         * ISSUED means the invoice has been created
         * and is active.
         */

        long pendingInvoices =
                invoiceRepository
                        .findByCompanyAndStatus(
                                company,
                                InvoiceStatus.ISSUED
                        )
                        .size();


        // ==========================================
        // LOW STOCK PRODUCTS
        // ==========================================

        long lowStockProducts =
                productRepository
                        .findLowStockProducts(company)
                        .size();


        // ==========================================
        // PENDING PURCHASE ORDERS
        // ==========================================

        /*
         * DRAFT purchase orders still need to be
         * processed.
         *
         * We can later include CONFIRMED orders
         * depending on the workflow.
         */

        long pendingPurchaseOrders =
                purchaseOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                PurchaseOrderStatus.DRAFT
                        )
                        .size();


        // ==========================================
        // TOTAL SALES
        // ==========================================

        LocalDate startDate =
                LocalDate.of(
                        LocalDate.now().getYear(),
                        1,
                        1
                );

        LocalDate endDate =
                LocalDate.now();


        BigDecimal totalSales =
                salesOrderRepository
                        .getRevenueBetween(
                                company,
                                startDate,
                                endDate
                        );


        if (totalSales == null) {

            totalSales =
                    BigDecimal.ZERO;
        }


        // ==========================================
        // TOTAL RECEIVABLES
        // ==========================================

        BigDecimal unpaidAmount =
                invoiceRepository
                        .findByCompanyAndPaymentStatus(
                                company,
                                PaymentStatus.UNPAID
                        )
                        .stream()
                        .map(invoice ->
                                invoice.getGrandTotal()
                        )
                        .filter(
                                java.util.Objects::nonNull
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );


        BigDecimal partiallyPaidAmount =
                invoiceRepository
                        .findByCompanyAndPaymentStatus(
                                company,
                                PaymentStatus.PARTIALLY_PAID
                        )
                        .stream()
                        .map(invoice ->
                                invoice.getGrandTotal()
                        )
                        .filter(
                                java.util.Objects::nonNull
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );


        BigDecimal totalReceivables =
                unpaidAmount.add(
                        partiallyPaidAmount
                );


        // ==========================================
        // RECENT ACTIVITIES
        // ==========================================

        /*
         * We will connect the existing activity
         * system here in the next step.
         */

        return ManagerDashboardResponse.builder()

                .totalCustomers(
                        totalCustomers
                )

                .pendingOrders(
                        pendingOrders
                )

                .pendingInvoices(
                        pendingInvoices
                )

                .lowStockProducts(
                        lowStockProducts
                )

                .pendingPurchaseOrders(
                        pendingPurchaseOrders
                )

                .totalSales(
                        totalSales
                )

                .totalReceivables(
                        totalReceivables
                )

                .recentActivities(
                        Collections.emptyList()
                )

                .build();
    }
}