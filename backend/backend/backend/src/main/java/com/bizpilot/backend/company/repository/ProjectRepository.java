package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository
        extends JpaRepository<Project, Long> {

    List<Project> findByCompany(Company company);

    List<Project> findByCompanyAndStatus(
            Company company,
            String status
    );

    Optional<Project> findByIdAndCompany(
            Long id,
            Company company
    );

    Optional<Project> findByCompanyAndName(
            Company company,
            String name
    );

    boolean existsByCompanyAndName(
            Company company,
            String name
    );
}