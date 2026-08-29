package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateInvoiceRequest;
import com.bizpilot.backend.company.dto.InvoiceItemResponse;
import com.bizpilot.backend.company.dto.InvoiceResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.entity.InvoiceItem;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.entity.SalesOrderItem;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerRepository;
import com.bizpilot.backend.company.repository.InvoiceRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import com.bizpilot.backend.company.service.calculation.InvoiceCalculationResult;
import com.bizpilot.backend.company.service.calculation.InvoiceCalculationStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final InvoiceCalculationStrategy calculationStrategy;

    // =========================================================
    // AUDIT LOG
    // =========================================================

    private final AuditLogService auditLogService;


    // =========================================================
    // CREATE INVOICE
    // =========================================================

    @Transactional
    public InvoiceResponse createInvoice(
            Long companyId,
            CreateInvoiceRequest request,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        SalesOrder salesOrder =
                salesOrderRepository
                        .findByIdAndCompany(
                                request.getSalesOrderId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Sales order not found"
                                )
                        );

        validateSalesOrderForInvoice(
                salesOrder
        );

        if (invoiceRepository.existsBySalesOrder(
                salesOrder)) {

            throw new RuntimeException(
                    "An invoice already exists for this sales order"
            );
        }

        Customer customer =
                salesOrder.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Sales order customer is missing"
            );
        }

        InvoiceCalculationResult calculation =
                calculationStrategy.calculate(
                        salesOrder
                );

        LocalDate invoiceDate =
                LocalDate.now();

        LocalDate dueDate =
                request.getDueDate();

        if (dueDate != null &&
                dueDate.isBefore(invoiceDate)) {

            throw new RuntimeException(
                    "Due date cannot be before invoice date"
            );
        }

        Invoice invoice =
                Invoice.builder()
                        .company(company)
                        .customer(customer)
                        .salesOrder(salesOrder)
                        .invoiceNumber(
                                generateInvoiceNumber(
                                        company
                                )
                        )
                        .invoiceDate(invoiceDate)
                        .dueDate(dueDate)
                        .subtotal(
                                calculation.getSubtotal()
                        )
                        .discountAmount(
                                calculation.getDiscountAmount()
                        )
                        .taxAmount(
                                calculation.getTaxAmount()
                        )
                        .grandTotal(
                                calculation.getGrandTotal()
                        )
                        .status(
                                InvoiceStatus.DRAFT
                        )
                        .paymentStatus(
                                PaymentStatus.UNPAID
                        )
                        .notes(
                                trimOrNull(
                                        request.getNotes()
                                )
                        )
                        .build();

        for (SalesOrderItem salesItem :
                salesOrder.getItems()) {

            InvoiceItem invoiceItem =
                    InvoiceItem.builder()
                            .product(
                                    salesItem.getProduct()
                            )
                            .productName(
                                    salesItem.getProductName()
                            )
                            .quantity(
                                    salesItem.getQuantity()
                            )
                            .unitPrice(
                                    salesItem.getUnitPrice()
                            )
                            .discountAmount(
                                    salesItem.getDiscountAmount()
                            )
                            .taxRate(
                                    salesItem.getTaxRate()
                            )
                            .taxAmount(
                                    salesItem.getTaxAmount()
                            )
                            .totalAmount(
                                    salesItem.getTotalAmount()
                            )
                            .build();

            invoice.addItem(invoiceItem);
        }

        Invoice savedInvoice =
                invoiceRepository.save(invoice);


        // =====================================================
        // AUDIT LOG - INVOICE CREATED
        // =====================================================

        auditLogService.log(
                companyId,
                "INVOICE_CREATED",
                "INVOICE",
                savedInvoice.getId(),
                "Invoice "
                        + savedInvoice.getInvoiceNumber()
                        + " was created",
                authenticatedEmail
        );


        return toResponse(savedInvoice);
    }


    // =========================================================
    // GET SINGLE INVOICE
    // =========================================================

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoice(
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

        return toResponse(invoice);
    }


    // =========================================================
    // GET ALL INVOICES
    // =========================================================

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getInvoices(
            Long companyId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        return invoiceRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // GET CUSTOMER INVOICES
    // =========================================================

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getCustomerInvoices(
            Long companyId,
            Long customerId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Customer customer =
                customerRepository
                        .findByIdAndCompany(
                                customerId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        return invoiceRepository
                .findByCompanyAndCustomer(
                        company,
                        customer
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // ISSUE INVOICE
    // =========================================================

    @Transactional
    public InvoiceResponse issueInvoice(
            Long companyId,
            Long invoiceId,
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
                getInvoiceEntity(
                        company,
                        invoiceId
                );

        if (invoice.getStatus()
                != InvoiceStatus.DRAFT) {

            throw new RuntimeException(
                    "Only DRAFT invoices can be issued"
            );
        }

        invoice.setStatus(
                InvoiceStatus.ISSUED
        );

        Invoice savedInvoice =
                invoiceRepository.save(invoice);


        // =====================================================
        // AUDIT LOG - INVOICE ISSUED
        // =====================================================

        auditLogService.log(
                companyId,
                "INVOICE_ISSUED",
                "INVOICE",
                savedInvoice.getId(),
                "Invoice "
                        + savedInvoice.getInvoiceNumber()
                        + " was issued",
                authenticatedEmail
        );


        return toResponse(savedInvoice);
    }


    // =========================================================
    // CANCEL INVOICE
    // =========================================================

    @Transactional
    public InvoiceResponse cancelInvoice(
            Long companyId,
            Long invoiceId,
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
                getInvoiceEntity(
                        company,
                        invoiceId
                );

        if (invoice.getStatus()
                == InvoiceStatus.CANCELLED) {

            throw new RuntimeException(
                    "Invoice is already cancelled"
            );
        }

        if (invoice.getPaymentStatus()
                == PaymentStatus.PAID) {

            throw new RuntimeException(
                    "Paid invoices cannot be cancelled"
            );
        }

        invoice.setStatus(
                InvoiceStatus.CANCELLED
        );

        Invoice savedInvoice =
                invoiceRepository.save(invoice);


        // =====================================================
        // AUDIT LOG - INVOICE CANCELLED
        // =====================================================

        auditLogService.log(
                companyId,
                "INVOICE_CANCELLED",
                "INVOICE",
                savedInvoice.getId(),
                "Invoice "
                        + savedInvoice.getInvoiceNumber()
                        + " was cancelled",
                authenticatedEmail
        );


        return toResponse(savedInvoice);
    }


    // =========================================================
    // VALIDATE SALES ORDER
    // =========================================================

    private void validateSalesOrderForInvoice(
            SalesOrder salesOrder) {

        SalesOrderStatus status =
                salesOrder.getStatus();

        if (status ==
                SalesOrderStatus.DRAFT) {

            throw new RuntimeException(
                    "DRAFT sales orders cannot be invoiced"
            );
        }

        if (status ==
                SalesOrderStatus.CANCELLED) {

            throw new RuntimeException(
                    "Cancelled sales orders cannot be invoiced"
            );
        }
    }


    // =========================================================
    // GET INVOICE ENTITY
    // =========================================================

    private Invoice getInvoiceEntity(
            Company company,
            Long invoiceId) {

        return invoiceRepository
                .findByIdAndCompany(
                        invoiceId,
                        company
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invoice not found"
                        )
                );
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
    // CHECK PERMISSION
    // =========================================================

    private void checkManagePermission(
            CompanyMembership membership) {

        String role =
                membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to manage invoices"
            );
        }
    }


    // =========================================================
    // GENERATE INVOICE NUMBER
    // =========================================================

    private String generateInvoiceNumber(
            Company company) {

        long count =
                invoiceRepository
                        .findByCompany(company)
                        .size();

        String invoiceNumber;

        do {

            count++;

            invoiceNumber =
                    String.format(
                            "INV-%03d",
                            count
                    );

        } while (
                invoiceRepository
                        .existsByCompanyAndInvoiceNumber(
                                company,
                                invoiceNumber
                        )
        );

        return invoiceNumber;
    }


    // =========================================================
    // TRIM STRING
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
    // RESPONSE MAPPER
    // =========================================================

    private InvoiceResponse toResponse(
            Invoice invoice) {

        List<InvoiceItemResponse> itemResponses =
                invoice.getItems()
                        .stream()
                        .map(item ->
                                InvoiceItemResponse.builder()
                                        .id(item.getId())
                                        .productId(
                                                item.getProduct().getId()
                                        )
                                        .productName(
                                                item.getProductName()
                                        )
                                        .quantity(
                                                item.getQuantity()
                                        )
                                        .unitPrice(
                                                item.getUnitPrice()
                                        )
                                        .discountAmount(
                                                item.getDiscountAmount()
                                        )
                                        .taxRate(
                                                item.getTaxRate()
                                        )
                                        .taxAmount(
                                                item.getTaxAmount()
                                        )
                                        .totalAmount(
                                                item.getTotalAmount()
                                        )
                                        .build()
                        )
                        .toList();

        return InvoiceResponse.builder()
                .id(invoice.getId())
                .companyId(
                        invoice.getCompany().getId()
                )
                .customerId(
                        invoice.getCustomer().getId()
                )
                .customerName(
                        invoice.getCustomer().getName()
                )
                .salesOrderId(
                        invoice.getSalesOrder().getId()
                )
                .salesOrderNumber(
                        invoice.getSalesOrder()
                                .getOrderNumber()
                )
                .invoiceNumber(
                        invoice.getInvoiceNumber()
                )
                .invoiceDate(
                        invoice.getInvoiceDate()
                )
                .dueDate(
                        invoice.getDueDate()
                )
                .subtotal(
                        invoice.getSubtotal()
                )
                .discountAmount(
                        invoice.getDiscountAmount()
                )
                .taxAmount(
                        invoice.getTaxAmount()
                )
                .grandTotal(
                        invoice.getGrandTotal()
                )
                .status(
                        invoice.getStatus()
                )
                .paymentStatus(
                        invoice.getPaymentStatus()
                )
                .notes(
                        invoice.getNotes()
                )
                .items(itemResponses)
                .createdAt(
                        invoice.getCreatedAt()
                )
                .updatedAt(
                        invoice.getUpdatedAt()
                )
                .build();
    }
    // =========================================================
// CUSTOMER - GET MY INVOICES
// =========================================================

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getMyInvoices(
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        Customer customer =
                user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked to a customer"
            );
        }

        return invoiceRepository
                .findByCustomerOrderByInvoiceDateDesc(
                        customer,
                        org.springframework.data.domain.PageRequest.of(
                                0,
                                100
                        )
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


// =========================================================
// CUSTOMER - GET MY INVOICE
// =========================================================

    @Transactional(readOnly = true)
    public InvoiceResponse getMyInvoice(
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

        Customer customer =
                user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked to a customer"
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

        return toResponse(invoice);
    }
}