package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.PurchaseOrder;
import com.bizpilot.backend.company.entity.Supplier;
import com.bizpilot.backend.company.enums.PurchaseOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PurchaseOrderRepository
        extends JpaRepository<PurchaseOrder, Long> {

    Optional<PurchaseOrder> findByIdAndCompany(
            Long id,
            Company company
    );


    Optional<PurchaseOrder>
    findByCompanyAndPurchaseOrderNumber(
            Company company,
            String purchaseOrderNumber
    );


    List<PurchaseOrder> findByCompany(
            Company company
    );


    List<PurchaseOrder>
    findByCompanyAndSupplier(
            Company company,
            Supplier supplier
    );


    List<PurchaseOrder>
    findByCompanyAndStatus(
            Company company,
            PurchaseOrderStatus status
    );


    boolean
    existsByCompanyAndPurchaseOrderNumber(
            Company company,
            String purchaseOrderNumber
    );
}