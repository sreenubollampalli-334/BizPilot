package com.bizpilot.backend.company.service;

import com.bizpilot.backend.company.dto.PaymentReminderResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerPaymentRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentReminderService {

    private final CompanyRepository companyRepository;

    private final InvoiceRepository invoiceRepository;

    private final CustomerPaymentRepository
            customerPaymentRepository;


    // =========================================================
    // GET PAYMENT REMINDERS
    // =========================================================

    @Transactional(readOnly = true)
    public List<PaymentReminderResponse> getReminders(
            Long companyId,
            String authenticatedEmail
    ) {

        Company company =
                companyRepository
                        .findById(companyId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );


        List<Invoice> invoices =
                invoiceRepository
                        .findByCompany(company);


        LocalDate today =
                LocalDate.now();


        return invoices
                .stream()

                // =================================================
                // ONLY ISSUED INVOICES
                // =================================================

                .filter(invoice ->
                        invoice.getStatus()
                                == InvoiceStatus.ISSUED
                )

                // =================================================
                // MUST HAVE DUE DATE
                // =================================================

                .filter(invoice ->
                        invoice.getDueDate() != null
                )

                // =================================================
                // DON'T PROCESS ALREADY PAID INVOICES
                // =================================================

                .filter(invoice ->
                        invoice.getPaymentStatus()
                                != PaymentStatus.PAID
                )

                // =================================================
                // CREATE REMINDER
                // =================================================

                .map(invoice ->
                        createReminder(
                                invoice,
                                today
                        )
                )

                // =================================================
                // REMOVE NON-REMINDERS
                // =================================================

                .filter(reminder ->
                        reminder != null
                )

                // =================================================
                // OVERDUE FIRST
                // =================================================

                .sorted(
                        Comparator
                                .comparing(
                                        PaymentReminderResponse
                                                ::getDueDate
                                )
                )

                .toList();
    }


    // =========================================================
    // CREATE REMINDER
    // =========================================================

    private PaymentReminderResponse createReminder(
            Invoice invoice,
            LocalDate today
    ) {

        LocalDate dueDate =
                invoice.getDueDate();


        long daysDifference =
                ChronoUnit.DAYS.between(
                        today,
                        dueDate
                );


        // =====================================================
        // PAYMENT TOTAL
        // =====================================================

        BigDecimal paidAmount =
                customerPaymentRepository
                        .findTotalAmountByInvoice(
                                invoice
                        );


        if (paidAmount == null) {

            paidAmount =
                    BigDecimal.ZERO;
        }


        BigDecimal invoiceAmount =
                invoice.getGrandTotal();


        if (invoiceAmount == null) {

            invoiceAmount =
                    BigDecimal.ZERO;
        }


        BigDecimal outstandingAmount =
                invoiceAmount.subtract(
                        paidAmount
                );


        // =====================================================
        // ALREADY FULLY PAID
        // =====================================================

        if (outstandingAmount.compareTo(
                BigDecimal.ZERO
        ) <= 0) {

            return null;
        }


        // =====================================================
        // OVERDUE
        // =====================================================

        if (daysDifference < 0) {

            long overdueDays =
                    Math.abs(daysDifference);


            return buildResponse(
                    invoice,
                    invoiceAmount,
                    paidAmount,
                    outstandingAmount,
                    "OVERDUE",
                    "DANGER",
                    overdueDays,
                    "Invoice is "
                            + overdueDays
                            + " day"
                            + (
                            overdueDays == 1
                                    ? ""
                                    : "s"
                    )
                            + " overdue"
            );
        }


        // =====================================================
        // DUE TODAY
        // =====================================================

        if (daysDifference == 0) {

            return buildResponse(
                    invoice,
                    invoiceAmount,
                    paidAmount,
                    outstandingAmount,
                    "DUE_TODAY",
                    "WARNING",
                    0L,
                    "Invoice is due today"
            );
        }


        // =====================================================
        // DUE THIS WEEK
        // =====================================================

        LocalDate endOfWeek =
                today.with(
                        DayOfWeek.SUNDAY
                );


        if (!dueDate.isAfter(
                endOfWeek
        )) {

            return buildResponse(
                    invoice,
                    invoiceAmount,
                    paidAmount,
                    outstandingAmount,
                    "DUE_THIS_WEEK",
                    "INFO",
                    daysDifference,
                    "Invoice is due in "
                            + daysDifference
                            + " day"
                            + (
                            daysDifference == 1
                                    ? ""
                                    : "s"
                    )
            );
        }


        // =====================================================
        // NOT A REMINDER
        // =====================================================

        return null;
    }


    // =========================================================
    // BUILD RESPONSE
    // =========================================================

    private PaymentReminderResponse buildResponse(
            Invoice invoice,
            BigDecimal invoiceAmount,
            BigDecimal paidAmount,
            BigDecimal outstandingAmount,
            String reminderType,
            String severity,
            Long days,
            String message
    ) {

        return PaymentReminderResponse
                .builder()

                .invoiceId(
                        invoice.getId()
                )

                .invoiceNumber(
                        invoice.getInvoiceNumber()
                )

                .customerId(
                        invoice.getCustomer().getId()
                )

                .customerName(
                        invoice.getCustomer().getName()
                )

                .dueDate(
                        invoice.getDueDate()
                )

                .invoiceAmount(
                        invoiceAmount
                )

                .paidAmount(
                        paidAmount
                )

                .outstandingAmount(
                        outstandingAmount
                )

                .reminderType(
                        reminderType
                )

                .severity(
                        severity
                )

                .days(
                        days
                )

                .message(
                        message
                )

                .build();
    }
}