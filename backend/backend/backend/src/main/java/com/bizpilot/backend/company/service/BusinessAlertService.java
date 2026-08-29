package com.bizpilot.backend.company.service;

import com.bizpilot.backend.company.dto.BusinessAlertResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CustomerPayment;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerPaymentRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import com.bizpilot.backend.inventory.dto.InventoryResponse;
import com.bizpilot.backend.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BusinessAlertService {

    private final CompanyRepository companyRepository;

    private final InvoiceRepository invoiceRepository;

    private final CustomerPaymentRepository
            customerPaymentRepository;

    private final InventoryService inventoryService;


    // =========================================================
    // GET ALL BUSINESS ALERTS
    // =========================================================

    @Transactional(readOnly = true)
    public List<BusinessAlertResponse> getAlerts(
            Long companyId,
            String authenticatedEmail
    ) {

        // Make sure company exists
        Company company =
                companyRepository
                        .findById(companyId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );


        List<BusinessAlertResponse> alerts =
                new ArrayList<>();


        // =====================================================
        // 1. OVERDUE INVOICES
        // =====================================================

        addOverdueInvoiceAlert(
                company,
                alerts
        );


        // =====================================================
        // 2. LOW STOCK
        // =====================================================

        addLowStockAlert(
                companyId,
                authenticatedEmail,
                alerts
        );


        // =====================================================
        // 3. OUTSTANDING AMOUNT
        // =====================================================

        addOutstandingAlert(
                company,
                alerts
        );


        // =====================================================
        // 4. INVOICES DUE THIS WEEK
        // =====================================================

        addDueThisWeekAlert(
                company,
                alerts
        );


        // =====================================================
        // 5. RECENT PAYMENT
        // =====================================================

        addRecentPaymentAlert(
                company,
                alerts
        );


        return alerts;
    }


    // =========================================================
    // OVERDUE INVOICES
    // =========================================================

    private void addOverdueInvoiceAlert(
            Company company,
            List<BusinessAlertResponse> alerts
    ) {

        LocalDate today =
                LocalDate.now();


        List<Invoice> invoices =
                invoiceRepository
                        .findByCompany(company);


        List<Invoice> overdueInvoices =
                invoices
                        .stream()
                        .filter(invoice ->
                                invoice.getStatus() != null
                                        && !"CANCELLED".equals(
                                        invoice.getStatus().name()
                                )
                        )
                        .filter(invoice ->
                                invoice.getPaymentStatus() != null
                                        && !"PAID".equals(
                                        invoice.getPaymentStatus().name()
                                )
                        )
                        .filter(invoice ->
                                invoice.getDueDate() != null
                                        && invoice.getDueDate()
                                        .isBefore(today)
                        )
                        .toList();


        if (overdueInvoices.isEmpty()) {
            return;
        }


        alerts.add(
                BusinessAlertResponse.builder()
                        .type(
                                "OVERDUE_INVOICE"
                        )
                        .severity(
                                "DANGER"
                        )
                        .title(
                                "Overdue invoices"
                        )
                        .message(
                                overdueInvoices.size()
                                        + " invoice"
                                        + (
                                        overdueInvoices.size() == 1
                                                ? " is"
                                                : "s are"
                                )
                                        + " overdue"
                        )
                        .count(
                                (long)
                                        overdueInvoices.size()
                        )
                        .build()
        );
    }


    // =========================================================
    // LOW STOCK
    // =========================================================

    private void addLowStockAlert(
            Long companyId,
            String authenticatedEmail,
            List<BusinessAlertResponse> alerts
    ) {

        List<InventoryResponse> lowStockProducts =
                inventoryService.getLowStockProducts(
                        companyId,
                        authenticatedEmail
                );


        if (lowStockProducts.isEmpty()) {
            return;
        }


        alerts.add(
                BusinessAlertResponse.builder()
                        .type(
                                "LOW_STOCK"
                        )
                        .severity(
                                "WARNING"
                        )
                        .title(
                                "Low stock"
                        )
                        .message(
                                lowStockProducts.size()
                                        + " product"
                                        + (
                                        lowStockProducts.size() == 1
                                                ? " is"
                                                : "s are"
                                )
                                        + " below minimum stock"
                        )
                        .count(
                                (long)
                                        lowStockProducts.size()
                        )
                        .build()
        );
    }


    // =========================================================
    // OUTSTANDING AMOUNT
    // =========================================================

    private void addOutstandingAlert(
            Company company,
            List<BusinessAlertResponse> alerts
    ) {

        List<Invoice> invoices =
                invoiceRepository
                        .findByCompany(company);


        BigDecimal outstanding =
                BigDecimal.ZERO;


        for (Invoice invoice : invoices) {

            if (invoice.getStatus() == null) {
                continue;
            }


            if ("CANCELLED".equals(
                    invoice.getStatus().name()
            )) {
                continue;
            }


            BigDecimal invoiceTotal =
                    invoice.getGrandTotal();


            if (invoiceTotal == null) {
                invoiceTotal =
                        BigDecimal.ZERO;
            }


            BigDecimal paid =
                    customerPaymentRepository
                            .findTotalAmountByInvoice(
                                    invoice
                            );


            if (paid == null) {
                paid =
                        BigDecimal.ZERO;
            }


            BigDecimal remaining =
                    invoiceTotal.subtract(
                            paid
                    );


            if (remaining.compareTo(
                    BigDecimal.ZERO
            ) > 0) {

                outstanding =
                        outstanding.add(
                                remaining
                        );
            }
        }


        if (outstanding.compareTo(
                BigDecimal.ZERO
        ) <= 0) {

            return;
        }


        alerts.add(
                BusinessAlertResponse.builder()
                        .type(
                                "OUTSTANDING"
                        )
                        .severity(
                                "WARNING"
                        )
                        .title(
                                "Outstanding amount"
                        )
                        .message(
                                formatCurrency(
                                        outstanding
                                )
                                        + " is outstanding"
                        )
                        .amount(
                                outstanding
                        )
                        .build()
        );
    }


    // =========================================================
    // DUE THIS WEEK
    // =========================================================

    private void addDueThisWeekAlert(
            Company company,
            List<BusinessAlertResponse> alerts
    ) {

        LocalDate today =
                LocalDate.now();


        LocalDate weekEnd =
                today.with(
                        DayOfWeek.SUNDAY
                );


        List<Invoice> dueThisWeek =
                invoiceRepository
                        .findByCompany(company)
                        .stream()
                        .filter(invoice ->
                                invoice.getStatus() != null
                                        && !"CANCELLED".equals(
                                        invoice.getStatus().name()
                                )
                        )
                        .filter(invoice ->
                                invoice.getPaymentStatus() != null
                                        && !"PAID".equals(
                                        invoice.getPaymentStatus().name()
                                )
                        )
                        .filter(invoice ->
                                invoice.getDueDate() != null
                        )
                        .filter(invoice -> {

                            LocalDate dueDate =
                                    invoice.getDueDate();

                            return !dueDate.isBefore(
                                    today
                            )
                                    && !dueDate.isAfter(
                                    weekEnd
                            );
                        })
                        .toList();


        if (dueThisWeek.isEmpty()) {
            return;
        }


        alerts.add(
                BusinessAlertResponse.builder()
                        .type(
                                "DUE_THIS_WEEK"
                        )
                        .severity(
                                "INFO"
                        )
                        .title(
                                "Invoices due this week"
                        )
                        .message(
                                dueThisWeek.size()
                                        + " invoice"
                                        + (
                                        dueThisWeek.size() == 1
                                                ? " is"
                                                : "s are"
                                )
                                        + " due this week"
                        )
                        .count(
                                (long)
                                        dueThisWeek.size()
                        )
                        .build()
        );
    }


    // =========================================================
    // RECENT PAYMENT
    // =========================================================

    private void addRecentPaymentAlert(
            Company company,
            List<BusinessAlertResponse> alerts
    ) {

        List<CustomerPayment> payments =
                customerPaymentRepository
                        .findByCompany(company);


        if (payments.isEmpty()) {
            return;
        }


        CustomerPayment latestPayment =
                payments
                        .stream()
                        .max(
                                Comparator.comparing(
                                        CustomerPayment::getCreatedAt
                                )
                        )
                        .orElse(null);


        if (latestPayment == null) {
            return;
        }


        String customerName =
                latestPayment
                        .getCustomer()
                        .getName();


        String amount =
                formatCurrency(
                        latestPayment.getAmount()
                );


        alerts.add(
                BusinessAlertResponse.builder()
                        .type(
                                "PAYMENT_RECEIVED"
                        )
                        .severity(
                                "SUCCESS"
                        )
                        .title(
                                "Payment received"
                        )
                        .message(
                                "Payment received from "
                                        + customerName
                        )
                        .amount(
                                latestPayment.getAmount()
                        )
                        .referenceId(
                                latestPayment.getId()
                        )
                        .referenceNumber(
                                latestPayment
                                        .getPaymentNumber()
                        )
                        .customerName(
                                customerName
                        )
                        .createdAt(
                                latestPayment
                                        .getCreatedAt()
                                        .toString()
                        )
                        .build()
        );
    }


    // =========================================================
    // CURRENCY
    // =========================================================

    private String formatCurrency(
            BigDecimal amount
    ) {

        if (amount == null) {
            amount =
                    BigDecimal.ZERO;
        }


        return "₹"
                + amount
                .setScale(
                        2,
                        java.math.RoundingMode.HALF_UP
                )
                .toPlainString();
    }
}