package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.PurchaseOrder;
import com.bizpilot.backend.company.entity.Supplier;
import com.bizpilot.backend.company.entity.SupplierPayment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface SupplierPaymentRepository
        extends JpaRepository<SupplierPayment, Long> {


    // ==========================================
    // FIND BY ID + COMPANY
    // ==========================================

    Optional<SupplierPayment>
    findByIdAndCompany(
            Long id,
            Company company
    );


    // ==========================================
    // FIND BY PAYMENT NUMBER
    // ==========================================

    Optional<SupplierPayment>
    findByCompanyAndPaymentNumber(
            Company company,
            String paymentNumber
    );


    // ==========================================
    // FIND COMPANY PAYMENTS
    // ==========================================

    List<SupplierPayment>
    findByCompanyOrderByPaymentDateDesc(
            Company company
    );


    // ==========================================
    // FIND SUPPLIER PAYMENTS
    // ==========================================

    List<SupplierPayment>
    findByCompanyAndSupplierOrderByPaymentDateDesc(
            Company company,
            Supplier supplier
    );


    // ==========================================
    // FIND PURCHASE ORDER PAYMENTS
    // ==========================================

    List<SupplierPayment>
    findByCompanyAndPurchaseOrderOrderByPaymentDateDesc(
            Company company,
            PurchaseOrder purchaseOrder
    );


    // ==========================================
    // TOTAL PAID FOR PURCHASE ORDER
    // ==========================================

    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM SupplierPayment p
            WHERE p.company = :company
            AND p.purchaseOrder = :purchaseOrder
            """)
    BigDecimal findTotalPaidByPurchaseOrder(
            @Param("company")
            Company company,

            @Param("purchaseOrder")
            PurchaseOrder purchaseOrder
    );


    // ==========================================
    // TOTAL PAYMENTS FOR COMPANY
    // ==========================================

    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM SupplierPayment p
            WHERE p.company = :company
            """)
    BigDecimal findTotalPaidByCompany(
            @Param("company")
            Company company
    );


    // ==========================================
    // CHECK PAYMENT NUMBER
    // ==========================================

    boolean existsByCompanyAndPaymentNumber(
            Company company,
            String paymentNumber
    );
}