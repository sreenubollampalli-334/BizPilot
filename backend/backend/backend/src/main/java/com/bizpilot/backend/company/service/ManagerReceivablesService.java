package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.ReceivableInvoiceResponse;
import com.bizpilot.backend.company.dto.ReceivablesSummaryResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerReceivablesService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final InvoiceRepository invoiceRepository;


    // =========================================================
    // SUMMARY
    // =========================================================

    @Transactional(readOnly = true)
    public ReceivablesSummaryResponse getSummary(
            String userEmail
    ) {

        Company company =
                getCompany(userEmail);


        List<Invoice> invoices =
                invoiceRepository
                        .findByCompanyAndPaymentStatusIn(
                                company,
                                List.of(
                                        PaymentStatus.UNPAID,
                                        PaymentStatus.PARTIALLY_PAID
                                )
                        );


        BigDecimal totalReceivables =
                BigDecimal.ZERO;

        BigDecimal unpaidAmount =
                BigDecimal.ZERO;

        BigDecimal partiallyPaidAmount =
                BigDecimal.ZERO;

        BigDecimal overdueAmount =
                BigDecimal.ZERO;

        long overdueInvoices = 0;


        LocalDate today =
                LocalDate.now();


        for (Invoice invoice : invoices) {

            BigDecimal amount =
                    invoice.getGrandTotal() != null
                            ? invoice.getGrandTotal()
                            : BigDecimal.ZERO;


            totalReceivables =
                    totalReceivables.add(amount);


            if (
                    invoice.getPaymentStatus()
                            == PaymentStatus.UNPAID
            ) {

                unpaidAmount =
                        unpaidAmount.add(amount);

            } else if (
                    invoice.getPaymentStatus()
                            == PaymentStatus.PARTIALLY_PAID
            ) {

                partiallyPaidAmount =
                        partiallyPaidAmount.add(amount);
            }


            if (
                    invoice.getDueDate() != null
                            &&
                            invoice.getDueDate()
                                    .isBefore(today)
            ) {

                overdueAmount =
                        overdueAmount.add(amount);

                overdueInvoices++;
            }
        }


        return ReceivablesSummaryResponse
                .builder()

                .totalReceivables(
                        totalReceivables
                )

                .unpaidAmount(
                        unpaidAmount
                )

                .partiallyPaidAmount(
                        partiallyPaidAmount
                )

                .overdueAmount(
                        overdueAmount
                )

                .totalInvoices(
                        invoices.size()
                )

                .overdueInvoices(
                        overdueInvoices
                )

                .build();
    }


    // =========================================================
    // DETAILS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ReceivableInvoiceResponse>
    getDetails(
            String userEmail
    ) {

        Company company =
                getCompany(userEmail);


        List<Invoice> invoices =
                invoiceRepository
                        .findByCompanyAndPaymentStatusIn(
                                company,
                                List.of(
                                        PaymentStatus.UNPAID,
                                        PaymentStatus.PARTIALLY_PAID
                                )
                        );


        LocalDate today =
                LocalDate.now();


        return invoices
                .stream()
                .map(invoice -> {

                    boolean overdue =
                            invoice.getDueDate() != null
                                    &&
                                    invoice.getDueDate()
                                            .isBefore(today);


                    String customerName =
                            invoice.getCustomer() != null
                                    ? invoice.getCustomer().getName()
                                    : "Unknown Customer";


                    return ReceivableInvoiceResponse
                            .builder()

                            .id(
                                    invoice.getId()
                            )

                            .invoiceNumber(
                                    invoice.getInvoiceNumber()
                            )

                            .customerName(
                                    customerName
                            )

                            .invoiceDate(
                                    invoice.getInvoiceDate()
                            )

                            .dueDate(
                                    invoice.getDueDate()
                            )

                            .amount(
                                    invoice.getGrandTotal()
                            )

                            .invoiceStatus(
                                    invoice.getStatus()
                                            .name()
                            )

                            .paymentStatus(
                                    invoice.getPaymentStatus()
                                            .name()
                            )

                            .overdue(
                                    overdue
                            )

                            .build();

                })
                .toList();
    }


    // =========================================================
    // GET COMPANY
    // =========================================================

    private Company getCompany(
            String userEmail
    ) {

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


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


        return membership.getCompany();
    }
}