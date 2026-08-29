package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.enums.CustomerStatus;
import com.bizpilot.backend.company.enums.CustomerType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerRepository
        extends JpaRepository<Customer, Long> {

    List<Customer> findByCompany(Company company);

    List<Customer> findByCompanyAndStatus(
            Company company,
            CustomerStatus status
    );

    List<Customer> findByCompanyAndCustomerType(
            Company company,
            CustomerType customerType
    );

    Optional<Customer> findByIdAndCompany(
            Long id,
            Company company
    );

    boolean existsByCompanyAndCustomerCode(
            Company company,
            String customerCode
    );

    boolean existsByCompanyAndCustomerCodeAndIdNot(
            Company company,
            String customerCode,
            Long id
    );
}