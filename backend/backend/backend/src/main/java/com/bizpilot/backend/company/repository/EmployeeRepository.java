package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Department;
import com.bizpilot.backend.company.entity.Employee;
import com.bizpilot.backend.Authentication.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {

    List<Employee> findByCompany(Company company);

    List<Employee> findByCompanyAndStatus(
            Company company,
            String status
    );

    Optional<Employee> findByCompanyAndUser(
            Company company,
            User user
    );

    Optional<Employee> findByCompanyAndEmployeeCode(
            Company company,
            String employeeCode
    );

    boolean existsByCompanyAndUser(
            Company company,
            User user
    );

    boolean existsByCompanyAndEmployeeCode(
            Company company,
            String employeeCode
    );
    long countByCompanyAndDepartmentAndStatus(
            Company company,
            Department department,
            String status
    );
    Optional<Employee> findByIdAndCompany(
            Long id,
            Company company
    );
}