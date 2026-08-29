package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.CustomerPayment;
import com.bizpilot.backend.company.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CustomerPaymentRepository
        extends JpaRepository<CustomerPayment, Long> {

    Optional<CustomerPayment> findByIdAndCompany(
            Long id,
            Company company
    );

    Optional<CustomerPayment> findByCompanyAndPaymentNumber(
            Company company,
            String paymentNumber
    );

    List<CustomerPayment> findByCompany(
            Company company
    );

    List<CustomerPayment> findByCompanyAndInvoice(
            Company company,
            Invoice invoice
    );

    List<CustomerPayment> findByCompanyAndCustomer(
            Company company,
            Customer customer
    );

    boolean existsByCompanyAndPaymentNumber(
            Company company,
            String paymentNumber
    );

    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM CustomerPayment p
            WHERE p.invoice = :invoice
            """)
    BigDecimal findTotalAmountByInvoice(
            @Param("invoice") Invoice invoice
    );

    // =========================================================
    // FINANCIAL ANALYTICS
    // =========================================================

    List<CustomerPayment> findByCompanyAndPaymentDateBetween(
            Company company,
            LocalDate startDate,
            LocalDate endDate
    );
    CustomerPayment findFirstByCompanyOrderByCreatedAtDesc(
            Company company
    );
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM CustomerPayment p
        WHERE p.company = :company
        AND p.paymentDate BETWEEN :startDate AND :endDate
        """)
    BigDecimal getTotalPaymentsBetween(
            @Param("company") Company company,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}