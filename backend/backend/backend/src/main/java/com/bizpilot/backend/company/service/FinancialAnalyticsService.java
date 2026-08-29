package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.FinancialAnalyticsResponse;
import com.bizpilot.backend.company.dto.MonthlyFinancialResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.CustomerPayment;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerPaymentRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class FinancialAnalyticsService {

    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    private final SalesOrderRepository salesOrderRepository;
    private final InvoiceRepository invoiceRepository;
    private final CustomerPaymentRepository paymentRepository;


    // =========================================================
    // GET FINANCIAL ANALYTICS
    // =========================================================

    @Transactional(readOnly = true)
    public FinancialAnalyticsResponse getAnalytics(
            Long companyId,
            LocalDate startDate,
            LocalDate endDate,
            String authenticatedEmail) {

        if (startDate == null) {
            throw new RuntimeException(
                    "Start date is required"
            );
        }

        if (endDate == null) {
            throw new RuntimeException(
                    "End date is required"
            );
        }

        if (endDate.isBefore(startDate)) {
            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );


        // =====================================================
        // SALES ORDERS
        // =====================================================

        List<SalesOrder> salesOrders =
                salesOrderRepository
                        .findByCompanyAndOrderDateBetween(
                                company,
                                startDate,
                                endDate
                        );


        BigDecimal totalSales =
                salesOrders
                        .stream()
                        .filter(order ->
                                order.getStatus()
                                        != null
                                        &&
                                        order.getStatus()
                                                != com.bizpilot.backend.company.enums.SalesOrderStatus.CANCELLED
                        )
                        .map(SalesOrder::getGrandTotal)
                        .filter(value ->
                                value != null
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );


        // =====================================================
        // INVOICES
        // =====================================================

        List<Invoice> invoices =
                invoiceRepository
                        .findByCompanyAndInvoiceDateBetween(
                                company,
                                startDate,
                                endDate
                        );


        List<Invoice> validInvoices =
                invoices
                        .stream()
                        .filter(invoice ->
                                invoice.getStatus()
                                        != InvoiceStatus.CANCELLED
                        )
                        .toList();


        BigDecimal totalInvoiced =
                validInvoices
                        .stream()
                        .map(Invoice::getGrandTotal)
                        .filter(value ->
                                value != null
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );


        // =====================================================
        // PAYMENTS
        // =====================================================

        List<CustomerPayment> payments =
                paymentRepository
                        .findByCompanyAndPaymentDateBetween(
                                company,
                                startDate,
                                endDate
                        );


        BigDecimal paymentsReceived =
                payments
                        .stream()
                        .map(CustomerPayment::getAmount)
                        .filter(value ->
                                value != null
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );


        // =====================================================
        // OUTSTANDING
        // =====================================================

        BigDecimal outstandingAmount =
                BigDecimal.ZERO;

        for (Invoice invoice :
                validInvoices) {

            BigDecimal totalPaid =
                    paymentRepository
                            .findTotalAmountByInvoice(
                                    invoice
                            );

            if (totalPaid == null) {
                totalPaid =
                        BigDecimal.ZERO;
            }

            BigDecimal outstanding =
                    invoice.getGrandTotal()
                            .subtract(totalPaid);

            if (outstanding.compareTo(
                    BigDecimal.ZERO
            ) > 0) {

                outstandingAmount =
                        outstandingAmount.add(
                                outstanding
                        );
            }
        }


        // =====================================================
        // INVOICE COUNTS
        // =====================================================

        long invoiceCount =
                validInvoices.size();


        long paidInvoiceCount =
                validInvoices
                        .stream()
                        .filter(invoice ->
                                invoice.getPaymentStatus()
                                        == PaymentStatus.PAID
                        )
                        .count();


        long partiallyPaidInvoiceCount =
                validInvoices
                        .stream()
                        .filter(invoice ->
                                invoice.getPaymentStatus()
                                        == PaymentStatus.PARTIALLY_PAID
                        )
                        .count();


        long unpaidInvoiceCount =
                validInvoices
                        .stream()
                        .filter(invoice ->
                                invoice.getPaymentStatus()
                                        == PaymentStatus.UNPAID
                        )
                        .count();


        // =====================================================
        // OVERDUE
        // =====================================================

        LocalDate today =
                LocalDate.now();

        long overdueInvoiceCount =
                validInvoices
                        .stream()
                        .filter(invoice -> {

                            if (invoice.getDueDate() == null) {
                                return false;
                            }

                            if (invoice.getDueDate()
                                    .isAfter(today)) {

                                return false;
                            }

                            return invoice.getPaymentStatus()
                                    != PaymentStatus.PAID;
                        })
                        .count();


        // =====================================================
        // MONTHLY DATA
        // =====================================================

        List<MonthlyFinancialResponse> monthlyData =
                buildMonthlyData(
                        salesOrders,
                        validInvoices,
                        payments,
                        startDate,
                        endDate
                );


        return FinancialAnalyticsResponse.builder()
                .totalSales(
                        scale(totalSales)
                )
                .totalInvoiced(
                        scale(totalInvoiced)
                )
                .paymentsReceived(
                        scale(paymentsReceived)
                )
                .outstandingAmount(
                        scale(outstandingAmount)
                )
                .salesOrderCount(
                        salesOrders
                                .stream()
                                .filter(order ->
                                        order.getStatus()
                                                != com.bizpilot.backend.company.enums.SalesOrderStatus.CANCELLED
                                )
                                .count()
                )
                .invoiceCount(
                        invoiceCount
                )
                .paidInvoiceCount(
                        paidInvoiceCount
                )
                .unpaidInvoiceCount(
                        unpaidInvoiceCount
                )
                .partiallyPaidInvoiceCount(
                        partiallyPaidInvoiceCount
                )
                .overdueInvoiceCount(
                        overdueInvoiceCount
                )
                .monthlyData(
                        monthlyData
                )
                .build();
    }


    // =========================================================
    // MONTHLY DATA
    // =========================================================

    private List<MonthlyFinancialResponse> buildMonthlyData(
            List<SalesOrder> orders,
            List<Invoice> invoices,
            List<CustomerPayment> payments,
            LocalDate startDate,
            LocalDate endDate) {

        YearMonth start =
                YearMonth.from(startDate);

        YearMonth end =
                YearMonth.from(endDate);


        Map<YearMonth, BigDecimal> salesMap =
                new LinkedHashMap<>();

        Map<YearMonth, BigDecimal> invoiceMap =
                new LinkedHashMap<>();

        Map<YearMonth, BigDecimal> paymentMap =
                new LinkedHashMap<>();


        YearMonth current =
                start;

        while (!current.isAfter(end)) {

            salesMap.put(
                    current,
                    BigDecimal.ZERO
            );

            invoiceMap.put(
                    current,
                    BigDecimal.ZERO
            );

            paymentMap.put(
                    current,
                    BigDecimal.ZERO
            );

            current =
                    current.plusMonths(1);
        }


        // =====================================================
        // SALES
        // =====================================================

        for (SalesOrder order :
                orders) {

            if (order.getStatus()
                    == com.bizpilot.backend.company.enums.SalesOrderStatus.CANCELLED) {
                continue;
            }

            YearMonth month =
                    YearMonth.from(
                            order.getOrderDate()
                    );

            if (salesMap.containsKey(month)) {

                salesMap.put(
                        month,
                        salesMap.get(month)
                                .add(
                                        safe(
                                                order.getGrandTotal()
                                        )
                                )
                );
            }
        }


        // =====================================================
        // INVOICES
        // =====================================================

        for (Invoice invoice :
                invoices) {

            YearMonth month =
                    YearMonth.from(
                            invoice.getInvoiceDate()
                    );

            if (invoiceMap.containsKey(month)) {

                invoiceMap.put(
                        month,
                        invoiceMap.get(month)
                                .add(
                                        safe(
                                                invoice.getGrandTotal()
                                        )
                                )
                );
            }
        }


        // =====================================================
        // PAYMENTS
        // =====================================================

        for (CustomerPayment payment :
                payments) {

            YearMonth month =
                    YearMonth.from(
                            payment.getPaymentDate()
                    );

            if (paymentMap.containsKey(month)) {

                paymentMap.put(
                        month,
                        paymentMap.get(month)
                                .add(
                                        safe(
                                                payment.getAmount()
                                        )
                                )
                );
            }
        }


        // =====================================================
        // RESPONSE
        // =====================================================

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern(
                        "MMM yyyy"
                );

        List<MonthlyFinancialResponse> result =
                new ArrayList<>();

        for (YearMonth month :
                salesMap.keySet()) {

            result.add(
                    MonthlyFinancialResponse.builder()
                            .month(
                                    month.format(
                                            formatter
                                    )
                            )
                            .sales(
                                    scale(
                                            salesMap.get(
                                                    month
                                            )
                                    )
                            )
                            .invoiced(
                                    scale(
                                            invoiceMap.get(
                                                    month
                                            )
                                    )
                            )
                            .payments(
                                    scale(
                                            paymentMap.get(
                                                    month
                                            )
                                    )
                            )
                            .build()
            );
        }

        return result;
    }


    // =========================================================
    // SAFE BIG DECIMAL
    // =========================================================

    private BigDecimal safe(
            BigDecimal value) {

        return value == null
                ? BigDecimal.ZERO
                : value;
    }


    // =========================================================
    // SCALE
    // =========================================================

    private BigDecimal scale(
            BigDecimal value) {

        return safe(value)
                .setScale(
                        2,
                        RoundingMode.HALF_UP
                );
    }


    // =========================================================
    // COMPANY
    // =========================================================

    private Company getCompany(
            Long companyId) {

        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }


    // =========================================================
    // MEMBERSHIP
    // =========================================================

    private CompanyMembership getActiveMembership(
            Company company,
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(
                                authenticatedEmail
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        CompanyMembership membership =
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                user
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(
                membership.getStatus()
        )) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        return membership;
    }
}