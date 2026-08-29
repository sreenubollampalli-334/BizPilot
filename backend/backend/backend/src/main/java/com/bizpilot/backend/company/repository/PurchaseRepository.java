package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Purchase;
import com.bizpilot.backend.company.entity.Vendor;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.PurchaseStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PurchaseRepository
        extends JpaRepository<Purchase, Long> {

    List<Purchase> findByCompany(Company company);

    List<Purchase> findByCompanyAndStatus(
            Company company,
            PurchaseStatus status
    );

    List<Purchase> findByCompanyAndPaymentStatus(
            Company company,
            PaymentStatus paymentStatus
    );

    List<Purchase> findByCompanyAndVendor(
            Company company,
            Vendor vendor
    );

    Optional<Purchase> findByIdAndCompany(
            Long id,
            Company company
    );

    boolean existsByCompanyAndPurchaseNumber(
            Company company,
            String purchaseNumber
    );
}