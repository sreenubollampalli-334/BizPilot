package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Category;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.enums.CategoryStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository
        extends JpaRepository<Category, Long> {

    List<Category> findByCompany(Company company);

    List<Category> findByCompanyAndStatus(
            Company company,
            CategoryStatus status
    );

    Optional<Category> findByIdAndCompany(
            Long id,
            Company company
    );

    boolean existsByCompanyAndName(
            Company company,
            String name
    );

    boolean existsByCompanyAndNameAndIdNot(
            Company company,
            String name,
            Long id
    );
}