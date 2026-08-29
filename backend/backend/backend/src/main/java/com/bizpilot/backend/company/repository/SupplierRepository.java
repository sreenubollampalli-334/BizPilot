package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Supplier;
import com.bizpilot.backend.company.enums.SupplierStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SupplierRepository
        extends JpaRepository<Supplier, Long> {


    // ==========================================
    // FIND BY ID + COMPANY
    // ==========================================

    Optional<Supplier> findByIdAndCompany(
            Long id,
            Company company
    );


    // ==========================================
    // FIND BY COMPANY
    // ==========================================

    List<Supplier> findByCompany(
            Company company
    );


    // ==========================================
    // FIND ACTIVE / INACTIVE
    // ==========================================

    List<Supplier> findByCompanyAndStatus(
            Company company,
            SupplierStatus status
    );


    // ==========================================
    // SEARCH BY NAME
    // ==========================================

    List<Supplier> findByCompanyAndNameContainingIgnoreCase(
            Company company,
            String name
    );


    // ==========================================
    // FIND BY EMAIL
    // ==========================================

    Optional<Supplier> findByCompanyAndEmail(
            Company company,
            String email
    );


    // ==========================================
    // CHECK EMAIL
    // ==========================================

    boolean existsByCompanyAndEmail(
            Company company,
            String email
    );
}