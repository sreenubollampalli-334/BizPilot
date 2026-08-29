package com.bizpilot.backend.payment.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CustomerPaymentResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerPaymentRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import com.bizpilot.backend.company.service.AuditLogService;
import com.bizpilot.backend.company.service.CustomerPaymentService;
import com.bizpilot.backend.payment.dto.RazorpayOrderResponse;
import com.bizpilot.backend.payment.dto.RazorpayPaymentResponse;
import com.bizpilot.backend.payment.dto.VerifyRazorpayPaymentRequest;
import com.bizpilot.backend.payment.gateway.PaymentGateway;
import com.bizpilot.backend.payment.gateway.PaymentOrderResult;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class RazorpayPaymentService {

    private final PaymentGateway paymentGateway;

    private final InvoiceRepository invoiceRepository;

    private final CustomerPaymentRepository paymentRepository;

    private final CompanyRepository companyRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final UserRepository userRepository;

    private final CustomerPaymentService customerPaymentService;

    // =========================================================
    // AUDIT LOG
    // =========================================================

    private final AuditLogService auditLogService;


    // =========================================================
    // CREATE RAZORPAY ORDER
    // =========================================================

    @Transactional
    public RazorpayOrderResponse createOrder(
            Long companyId,
            Long invoiceId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCompany(
                                invoiceId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        validateInvoice(invoice);

        BigDecimal totalPaid =
                paymentRepository
                        .findTotalAmountByInvoice(
                                invoice
                        );

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstandingAmount =
                invoice.getGrandTotal()
                        .subtract(totalPaid);

        if (outstandingAmount
                .compareTo(BigDecimal.ZERO) <= 0) {

            throw new RuntimeException(
                    "Invoice has no outstanding amount"
            );
        }


        System.out.println(
                "========== BEFORE RAZORPAY =========="
        );

        System.out.println(
                "Invoice ID: "
                        + invoice.getId()
        );

        System.out.println(
                "Invoice Number: "
                        + invoice.getInvoiceNumber()
        );

        System.out.println(
                "Grand Total: "
                        + invoice.getGrandTotal()
        );

        System.out.println(
                "Total Paid: "
                        + totalPaid
        );

        System.out.println(
                "Outstanding: "
                        + outstandingAmount
        );

        System.out.println(
                "Calling payment gateway..."
        );

        System.out.println(
                "======================================"
        );


        PaymentOrderResult order =
                paymentGateway.createOrder(
                        invoice.getId(),
                        invoice.getInvoiceNumber(),
                        outstandingAmount
                );


        System.out.println(
                "========== AFTER RAZORPAY =========="
        );

        System.out.println(
                "Order ID: "
                        + order.getOrderId()
        );

        System.out.println(
                "Amount: "
                        + order.getAmount()
        );

        System.out.println(
                "Currency: "
                        + order.getCurrency()
        );

        System.out.println(
                "Receipt: "
                        + order.getReceipt()
        );

        System.out.println(
                "===================================="
        );


        return RazorpayOrderResponse.builder()

                .invoiceId(
                        invoice.getId()
                )

                .invoiceNumber(
                        invoice.getInvoiceNumber()
                )

                .razorpayOrderId(
                        order.getOrderId()
                )

                .amount(
                        order.getAmount()
                )

                .currency(
                        order.getCurrency()
                )

                .receipt(
                        order.getReceipt()
                )

                .build();
    }


    // =========================================================
    // VALIDATE INVOICE
    // =========================================================

    private void validateInvoice(
            Invoice invoice) {

        if (invoice.getStatus()
                == InvoiceStatus.DRAFT) {

            throw new RuntimeException(
                    "DRAFT invoices cannot receive online payments"
            );
        }

        if (invoice.getStatus()
                == InvoiceStatus.CANCELLED) {

            throw new RuntimeException(
                    "Cancelled invoices cannot receive payments"
            );
        }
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
                membership.getStatus())) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        return membership;
    }


    // =========================================================
    // VERIFY RAZORPAY PAYMENT
    // =========================================================

    @Transactional
    public RazorpayPaymentResponse verifyPayment(
            Long companyId,
            VerifyRazorpayPaymentRequest request,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCompany(
                                request.getInvoiceId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        validateInvoice(invoice);

        BigDecimal totalPaid =
                paymentRepository
                        .findTotalAmountByInvoice(
                                invoice
                        );

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstanding =
                invoice.getGrandTotal()
                        .subtract(totalPaid);

        if (outstanding.compareTo(
                BigDecimal.ZERO
        ) <= 0) {

            throw new RuntimeException(
                    "Invoice has no outstanding amount"
            );
        }


        // =====================================================
        // VERIFY PAYMENT WITH RAZORPAY
        // =====================================================

        boolean verified =
                paymentGateway.verifyPayment(
                        request.getRazorpayOrderId(),
                        request.getRazorpayPaymentId(),
                        request.getRazorpaySignature()
                );


        if (!verified) {

            throw new RuntimeException(
                    "Razorpay payment verification failed"
            );
        }


        // =====================================================
        // CREATE PAYMENT RECORD
        // =====================================================

        CustomerPaymentResponse payment =
                customerPaymentService.createRazorpayPayment(
                        companyId,
                        invoice.getId(),
                        outstanding,
                        request.getRazorpayPaymentId(),
                        authenticatedEmail
                );


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "PAYMENT_RECEIVED",
                "INVOICE",
                invoice.getId(),
                "Payment of "
                        + outstanding
                        + " received for invoice "
                        + invoice.getInvoiceNumber()
                        + " through Razorpay",
                authenticatedEmail
        );


        // =====================================================
        // RESPONSE
        // =====================================================

        return RazorpayPaymentResponse.builder()

                .verified(true)

                .message(
                        "Razorpay payment verified successfully"
                )

                .payment(payment)

                .build();
    }
    // =========================================================
// CUSTOMER - CREATE RAZORPAY ORDER
// =========================================================

    @Transactional
    public RazorpayOrderResponse createCustomerOrder(
            Long invoiceId,
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        if (user.getCustomer() == null) {
            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCustomer(
                                invoiceId,
                                user.getCustomer()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        validateInvoice(invoice);

        BigDecimal totalPaid =
                paymentRepository
                        .findTotalAmountByInvoice(invoice);

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstanding =
                invoice.getGrandTotal()
                        .subtract(totalPaid);

        if (outstanding.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException(
                    "Invoice has no outstanding amount"
            );
        }

        PaymentOrderResult order =
                paymentGateway.createOrder(
                        invoice.getId(),
                        invoice.getInvoiceNumber(),
                        outstanding
                );

        return RazorpayOrderResponse.builder()
                .invoiceId(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .razorpayOrderId(order.getOrderId())
                .amount(order.getAmount())
                .currency(order.getCurrency())
                .receipt(order.getReceipt())
                .build();
    }
    // =========================================================
// CUSTOMER - VERIFY RAZORPAY PAYMENT
// =========================================================

    @Transactional
    public RazorpayPaymentResponse verifyCustomerPayment(
            VerifyRazorpayPaymentRequest request,
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        if (user.getCustomer() == null) {
            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCustomer(
                                request.getInvoiceId(),
                                user.getCustomer()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        validateInvoice(invoice);

        BigDecimal totalPaid =
                paymentRepository
                        .findTotalAmountByInvoice(invoice);

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstanding =
                invoice.getGrandTotal()
                        .subtract(totalPaid);

        if (outstanding.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException(
                    "Invoice has no outstanding amount"
            );
        }

        // =====================================================
        // VERIFY WITH RAZORPAY
        // =====================================================

        boolean verified =
                paymentGateway.verifyPayment(
                        request.getRazorpayOrderId(),
                        request.getRazorpayPaymentId(),
                        request.getRazorpaySignature()
                );

        if (!verified) {
            throw new RuntimeException(
                    "Razorpay payment verification failed"
            );
        }

        // =====================================================
        // CREATE CUSTOMER PAYMENT
        // =====================================================

        CustomerPaymentResponse payment =
                customerPaymentService.createRazorpayPayment(
                        invoice.getCompany().getId(),
                        invoice.getId(),
                        outstanding,
                        request.getRazorpayPaymentId(),
                        authenticatedEmail
                );

        // =====================================================
        // AUDIT
        // =====================================================

        auditLogService.log(
                invoice.getCompany().getId(),
                "PAYMENT_RECEIVED",
                "INVOICE",
                invoice.getId(),
                "Customer payment of "
                        + outstanding
                        + " received through Razorpay for invoice "
                        + invoice.getInvoiceNumber(),
                authenticatedEmail
        );

        return RazorpayPaymentResponse.builder()
                .verified(true)
                .message(
                        "Razorpay payment verified successfully"
                )
                .payment(payment)
                .build();
    }
}