package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.AuditLog;
import com.bizpilot.backend.company.entity.Company;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository
        extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByCompanyOrderByCreatedAtDesc(
            Company company
    );

    List<AuditLog> findByCompanyOrderByCreatedAtDesc(
            Company company,
            Pageable pageable
    );

    List<AuditLog> findByCompanyAndActionOrderByCreatedAtDesc(
            Company company,
            String action
    );
}