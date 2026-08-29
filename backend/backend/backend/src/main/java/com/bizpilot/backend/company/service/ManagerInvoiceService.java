package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.PendingInvoiceResponse;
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
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerInvoiceService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final InvoiceRepository invoiceRepository;


    // =========================================================
    // GET PENDING INVOICES
    // =========================================================

    @Transactional(readOnly = true)
    public List<PendingInvoiceResponse> getPendingInvoices(
            String userEmail
    ) {

        // =====================================================
        // FIND USER
        // =====================================================

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


        // =====================================================
        // FIND ACTIVE MEMBERSHIP
        // =====================================================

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


        Company company =
                membership.getCompany();


        // =====================================================
        // FIND UNPAID INVOICES
        // =====================================================

        List<Invoice> unpaidInvoices =
                invoiceRepository
                        .findByCompanyAndPaymentStatus(
                                company,
                                PaymentStatus.UNPAID
                        );


        // =====================================================
        // FIND PARTIALLY PAID INVOICES
        // =====================================================

        List<Invoice> partiallyPaidInvoices =
                invoiceRepository
                        .findByCompanyAndPaymentStatus(
                                company,
                                PaymentStatus.PARTIALLY_PAID
                        );


        // =====================================================
        // COMBINE
        // =====================================================

        List<Invoice> pendingInvoices =
                new ArrayList<>();


        pendingInvoices.addAll(
                unpaidInvoices
        );

        pendingInvoices.addAll(
                partiallyPaidInvoices
        );


        // =====================================================
        // MAP RESPONSE
        // =====================================================

        return pendingInvoices
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // =========================================================
    // MAP INVOICE
    // =========================================================

    private PendingInvoiceResponse mapToResponse(
            Invoice invoice
    ) {

        String customerName =
                invoice.getCustomer() != null
                        ? invoice.getCustomer().getName()
                        : "Unknown Customer";


        BigDecimal outstandingAmount =
                invoice.getGrandTotal();


        return PendingInvoiceResponse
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

                .grandTotal(
                        invoice.getGrandTotal()
                )

                .outstandingAmount(
                        outstandingAmount
                )

                .status(
                        invoice.getStatus()
                                .name()
                )

                .paymentStatus(
                        invoice.getPaymentStatus()
                                .name()
                )

                .build();
    }
}