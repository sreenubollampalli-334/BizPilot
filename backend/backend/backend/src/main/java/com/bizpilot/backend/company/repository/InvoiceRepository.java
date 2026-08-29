package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.Invoice;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface InvoiceRepository
        extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByIdAndCompany(
            Long id,
            Company company
    );

    Optional<Invoice> findByCompanyAndInvoiceNumber(
            Company company,
            String invoiceNumber
    );

    Optional<Invoice> findBySalesOrder(
            SalesOrder salesOrder
    );

    List<Invoice> findByCompany(
            Company company
    );

    List<Invoice> findByCompanyAndCustomer(
            Company company,
            Customer customer
    );

    List<Invoice> findByCompanyAndStatus(
            Company company,
            InvoiceStatus status
    );

    List<Invoice> findByCompanyAndPaymentStatus(
            Company company,
            PaymentStatus paymentStatus
    );

    boolean existsByCompanyAndInvoiceNumber(
            Company company,
            String invoiceNumber
    );

    boolean existsBySalesOrder(
            SalesOrder salesOrder
    );

    // =========================================================
    // FINANCIAL ANALYTICS
    // =========================================================

    List<Invoice> findByCompanyAndInvoiceDateBetween(
            Company company,
            LocalDate startDate,
            LocalDate endDate
    );
    List<Invoice> findByCompanyAndPaymentStatusIn(
            Company company,
            List<PaymentStatus> paymentStatuses
    );
    long countByCustomer(
            Customer customer
    );
    long countByCustomerAndPaymentStatusIn(
            Customer customer,
            List<PaymentStatus> paymentStatuses
    );
    List<Invoice> findByCustomerOrderByInvoiceDateDesc(
            Customer customer,
            Pageable pageable
    );
    @Query("""
        SELECT COALESCE(SUM(i.grandTotal), 0)
        FROM Invoice i
        WHERE i.customer = :customer
        AND i.paymentStatus IN (
            com.bizpilot.backend.company.enums.PaymentStatus.UNPAID,
            com.bizpilot.backend.company.enums.PaymentStatus.PARTIALLY_PAID
        )
        """)
    BigDecimal getOutstandingAmount(
            @Param("customer") Customer customer
    );
    Optional<Invoice> findByIdAndCustomer(
            Long id,
            Customer customer
    );

}