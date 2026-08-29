package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Purchase;
import com.bizpilot.backend.company.entity.Vendor;
import com.bizpilot.backend.company.entity.VendorPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface VendorPaymentRepository
        extends JpaRepository<VendorPayment, Long> {

    Optional<VendorPayment> findByIdAndCompany(
            Long id,
            Company company
    );

    List<VendorPayment> findByCompany(
            Company company
    );

    List<VendorPayment> findByCompanyAndPurchase(
            Company company,
            Purchase purchase
    );

    List<VendorPayment> findByCompanyAndVendor(
            Company company,
            Vendor vendor
    );

    boolean existsByCompanyAndPaymentNumber(
            Company company,
            String paymentNumber
    );

    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM VendorPayment p
            WHERE p.company = :company
            AND p.purchase = :purchase
            """)
    BigDecimal getTotalPaidForPurchase(
            @Param("company") Company company,
            @Param("purchase") Purchase purchase
    );
}