package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateCustomerPaymentRequest;
import com.bizpilot.backend.company.dto.CustomerPaymentResponse;
import com.bizpilot.backend.company.dto.CustomerPaymentSummaryResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.CustomerPayment;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentMethod;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerPaymentRepository;
import com.bizpilot.backend.company.repository.CustomerRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerPaymentService {

    private final CustomerPaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;


    // =========================================================
    // CREATE MANUAL PAYMENT
    // OWNER / ADMIN / MANAGER
    // =========================================================

    @Transactional
    public CustomerPaymentResponse createPayment(
            Long companyId,
            CreateCustomerPaymentRequest request,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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

        validateInvoiceForPayment(invoice);

        BigDecimal totalPaid =
                paymentRepository
                        .findTotalAmountByInvoice(invoice);

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstanding =
                invoice.getGrandTotal()
                        .subtract(totalPaid);

        if (outstanding.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException(
                    "Invoice payment total is invalid"
            );
        }

        if (request.getAmount()
                .compareTo(outstanding) > 0) {

            throw new RuntimeException(
                    "Payment amount exceeds outstanding amount"
            );
        }

        LocalDate paymentDate =
                request.getPaymentDate() == null
                        ? LocalDate.now()
                        : request.getPaymentDate();

        if (paymentDate.isAfter(LocalDate.now())) {
            throw new RuntimeException(
                    "Payment date cannot be in the future"
            );
        }

        Customer customer =
                invoice.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Invoice customer is missing"
            );
        }

        CustomerPayment payment =
                CustomerPayment.builder()
                        .company(company)
                        .invoice(invoice)
                        .customer(customer)
                        .paymentNumber(
                                generatePaymentNumber(company)
                        )
                        .paymentDate(paymentDate)
                        .amount(request.getAmount())
                        .paymentMethod(
                                request.getPaymentMethod()
                        )
                        .referenceNumber(
                                trimOrNull(
                                        request.getReferenceNumber()
                                )
                        )
                        .notes(
                                trimOrNull(
                                        request.getNotes()
                                )
                        )
                        .build();

        CustomerPayment saved =
                paymentRepository.save(payment);

        BigDecimal newTotalPaid =
                totalPaid.add(
                        request.getAmount()
                );

        updateInvoicePaymentStatus(
                invoice,
                newTotalPaid
        );

        invoiceRepository.save(invoice);

        return toResponse(saved);
    }


    // =========================================================
    // CUSTOMER RAZORPAY PAYMENT
    // =========================================================

    @Transactional
    public CustomerPaymentResponse createRazorpayPayment(
            Long companyId,
            Long invoiceId,
            BigDecimal amount,
            String paymentId,
            String authenticatedEmail) {

        // -----------------------------------------------------
        // FIND AUTHENTICATED CUSTOMER
        // -----------------------------------------------------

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

        Customer customer =
                user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        // -----------------------------------------------------
        // FIND INVOICE BELONGING TO CUSTOMER
        // -----------------------------------------------------

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCustomer(
                                invoiceId,
                                customer
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        // -----------------------------------------------------
        // VALIDATE INVOICE
        // -----------------------------------------------------

        validateInvoiceForPayment(invoice);

        // -----------------------------------------------------
        // CALCULATE OUTSTANDING
        // -----------------------------------------------------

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

        // -----------------------------------------------------
        // VALIDATE PAYMENT AMOUNT
        // -----------------------------------------------------

        if (amount == null ||
                amount.compareTo(
                        BigDecimal.ZERO
                ) <= 0) {

            throw new RuntimeException(
                    "Payment amount must be greater than zero"
            );
        }

        if (amount.compareTo(
                outstanding
        ) > 0) {

            throw new RuntimeException(
                    "Payment amount exceeds outstanding amount"
            );
        }

        // -----------------------------------------------------
        // CREATE PAYMENT
        // -----------------------------------------------------

        CustomerPayment payment =
                CustomerPayment.builder()
                        .company(invoice.getCompany())
                        .invoice(invoice)
                        .customer(customer)
                        .paymentNumber(
                                generatePaymentNumber(
                                        invoice.getCompany()
                                )
                        )
                        .paymentDate(
                                LocalDate.now()
                        )
                        .amount(amount)
                        .paymentMethod(
                                PaymentMethod.RAZORPAY
                        )
                        .referenceNumber(
                                trimOrNull(paymentId)
                        )
                        .notes(
                                "Razorpay payment"
                        )
                        .build();

        CustomerPayment saved =
                paymentRepository.save(payment);

        // -----------------------------------------------------
        // UPDATE INVOICE PAYMENT STATUS
        // -----------------------------------------------------

        BigDecimal newTotalPaid =
                totalPaid.add(amount);

        updateInvoicePaymentStatus(
                invoice,
                newTotalPaid
        );

        invoiceRepository.save(invoice);

        return toResponse(saved);
    }


    // =========================================================
    // GET PAYMENTS
    // =========================================================

    @Transactional(readOnly = true)
    public List<CustomerPaymentResponse> getPayments(
            Long companyId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        return paymentRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // GET INVOICE PAYMENTS
    // =========================================================

    @Transactional(readOnly = true)
    public List<CustomerPaymentResponse> getInvoicePayments(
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

        return paymentRepository
                .findByCompanyAndInvoice(
                        company,
                        invoice
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // PAYMENT SUMMARY
    // =========================================================

    @Transactional(readOnly = true)
    public CustomerPaymentSummaryResponse getPaymentSummary(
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

        return CustomerPaymentSummaryResponse.builder()
                .invoiceId(invoice.getId())
                .invoiceNumber(
                        invoice.getInvoiceNumber()
                )
                .grandTotal(
                        invoice.getGrandTotal()
                )
                .totalPaid(totalPaid)
                .outstandingAmount(outstanding)
                .paymentStatus(
                        invoice.getPaymentStatus()
                )
                .build();
    }


    // =========================================================
    // VALIDATE INVOICE
    // =========================================================

    private void validateInvoiceForPayment(
            Invoice invoice) {

        if (invoice.getStatus()
                == InvoiceStatus.DRAFT) {

            throw new RuntimeException(
                    "DRAFT invoices cannot receive payments"
            );
        }

        if (invoice.getStatus()
                == InvoiceStatus.CANCELLED) {

            throw new RuntimeException(
                    "Cancelled invoices cannot receive payments"
            );
        }

        if (invoice.getPaymentStatus()
                == PaymentStatus.PAID) {

            throw new RuntimeException(
                    "Invoice is already fully paid"
            );
        }
    }


    // =========================================================
    // UPDATE PAYMENT STATUS
    // =========================================================

    private void updateInvoicePaymentStatus(
            Invoice invoice,
            BigDecimal totalPaid) {

        BigDecimal grandTotal =
                invoice.getGrandTotal();

        if (totalPaid.compareTo(
                grandTotal
        ) >= 0) {

            invoice.setPaymentStatus(
                    PaymentStatus.PAID
            );

        } else if (totalPaid.compareTo(
                BigDecimal.ZERO
        ) > 0) {

            invoice.setPaymentStatus(
                    PaymentStatus.PARTIALLY_PAID
            );

        } else {

            invoice.setPaymentStatus(
                    PaymentStatus.UNPAID
            );
        }
    }


    // =========================================================
    // GENERATE PAYMENT NUMBER
    // =========================================================

    private String generatePaymentNumber(
            Company company) {

        long count =
                paymentRepository
                        .findByCompany(company)
                        .size();

        String paymentNumber;

        do {

            count++;

            paymentNumber =
                    String.format(
                            "PAY-%03d",
                            count
                    );

        } while (
                paymentRepository
                        .existsByCompanyAndPaymentNumber(
                                company,
                                paymentNumber
                        )
        );

        return paymentNumber;
    }


    // =========================================================
    // RESPONSE
    // =========================================================

    private CustomerPaymentResponse toResponse(
            CustomerPayment payment) {

        return CustomerPaymentResponse.builder()
                .id(payment.getId())
                .companyId(
                        payment.getCompany().getId()
                )
                .invoiceId(
                        payment.getInvoice().getId()
                )
                .invoiceNumber(
                        payment.getInvoice()
                                .getInvoiceNumber()
                )
                .customerId(
                        payment.getCustomer().getId()
                )
                .customerName(
                        payment.getCustomer().getName()
                )
                .paymentNumber(
                        payment.getPaymentNumber()
                )
                .paymentDate(
                        payment.getPaymentDate()
                )
                .amount(payment.getAmount())
                .paymentMethod(
                        payment.getPaymentMethod()
                )
                .referenceNumber(
                        payment.getReferenceNumber()
                )
                .notes(payment.getNotes())
                .createdAt(
                        payment.getCreatedAt()
                )
                .updatedAt(
                        payment.getUpdatedAt()
                )
                .build();
    }


    // =========================================================
    // GET COMPANY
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
    // GET ACTIVE MEMBERSHIP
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
    // MANAGE PERMISSION
    // =========================================================

    private void checkManagePermission(
            CompanyMembership membership) {

        String role =
                membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to manage customer payments"
            );
        }
    }


    // =========================================================
    // TRIM
    // =========================================================

    private String trimOrNull(
            String value) {

        if (value == null ||
                value.trim().isEmpty()) {

            return null;
        }

        return value.trim();
    }
    // =========================================================
// CUSTOMER PAYMENT HISTORY
// =========================================================

    @Transactional(readOnly = true)
    public List<CustomerPaymentResponse> getMyPayments(
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        Customer customer = user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        return paymentRepository
                .findByCompanyAndCustomer(
                        customer.getCompany(),
                        customer
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


// =========================================================
// CUSTOMER INVOICE PAYMENTS
// =========================================================

    @Transactional(readOnly = true)
    public List<CustomerPaymentResponse> getMyInvoicePayments(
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

        Customer customer = user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCustomer(
                                invoiceId,
                                customer
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        return paymentRepository
                .findByCompanyAndInvoice(
                        customer.getCompany(),
                        invoice
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


// =========================================================
// CUSTOMER PAYMENT SUMMARY
// =========================================================

    @Transactional(readOnly = true)
    public CustomerPaymentSummaryResponse getMyPaymentSummary(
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

        Customer customer = user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        Invoice invoice =
                invoiceRepository
                        .findByIdAndCustomer(
                                invoiceId,
                                customer
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"
                                )
                        );

        BigDecimal totalPaid =
                paymentRepository
                        .findTotalAmountByInvoice(invoice);

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstanding =
                invoice.getGrandTotal()
                        .subtract(totalPaid);

        return CustomerPaymentSummaryResponse.builder()
                .invoiceId(invoice.getId())
                .invoiceNumber(
                        invoice.getInvoiceNumber()
                )
                .grandTotal(
                        invoice.getGrandTotal()
                )
                .totalPaid(totalPaid)
                .outstandingAmount(outstanding)
                .paymentStatus(
                        invoice.getPaymentStatus()
                )
                .build();
    }
}