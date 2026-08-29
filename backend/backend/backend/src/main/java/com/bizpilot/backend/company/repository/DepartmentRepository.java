package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    List<Department> findByCompany(Company company);

    List<Department> findByCompanyAndStatus(
            Company company,
            String status
    );

    Optional<Department> findByCompanyAndName(
            Company company,
            String name
    );

    Optional<Department> findByIdAndCompany(
            Long id,
            Company company
    );

    boolean existsByCompanyAndName(
            Company company,
            String name
    );
}