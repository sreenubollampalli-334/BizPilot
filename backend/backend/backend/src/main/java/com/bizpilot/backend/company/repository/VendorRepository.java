package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Vendor;
import com.bizpilot.backend.company.enums.VendorStatus;
import com.bizpilot.backend.company.enums.VendorType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VendorRepository
        extends JpaRepository<Vendor, Long> {

    List<Vendor> findByCompany(Company company);

    List<Vendor> findByCompanyAndStatus(
            Company company,
            VendorStatus status
    );

    List<Vendor> findByCompanyAndVendorType(
            Company company,
            VendorType vendorType
    );

    Optional<Vendor> findByIdAndCompany(
            Long id,
            Company company
    );

    boolean existsByCompanyAndVendorCode(
            Company company,
            String vendorCode
    );

    boolean existsByCompanyAndVendorCodeAndIdNot(
            Company company,
            String vendorCode,
            Long id
    );
}