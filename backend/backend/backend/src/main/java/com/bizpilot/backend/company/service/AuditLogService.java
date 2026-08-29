package com.bizpilot.backend.company.service;

import com.bizpilot.backend.company.dto.AuditLogResponse;
import com.bizpilot.backend.company.entity.AuditLog;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.repository.AuditLogRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final CompanyRepository companyRepository;

    // =====================================================
    // CREATE AUDIT LOG
    // =====================================================

    @Transactional
    public void log(
            Long companyId,
            String action,
            String entityType,
            Long entityId,
            String description,
            String performedBy
    ) {

        Company company =
                companyRepository
                        .findById(companyId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );

        AuditLog auditLog =
                AuditLog.builder()
                        .company(company)
                        .action(action)
                        .entityType(entityType)
                        .entityId(entityId)
                        .description(description)
                        .performedBy(performedBy)
                        .build();

        auditLogRepository.save(auditLog);
    }


    // =====================================================
    // GET ALL LOGS
    // =====================================================

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getLogs(
            Long companyId
    ) {

        Company company =
                companyRepository
                        .findById(companyId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );

        return auditLogRepository
                .findByCompanyOrderByCreatedAtDesc(
                        company
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =====================================================
    // GET RECENT LOGS
    // =====================================================

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getRecentLogs(
            Long companyId,
            int limit
    ) {

        Company company =
                companyRepository
                        .findById(companyId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company not found"
                                )
                        );

        return auditLogRepository
                .findByCompanyOrderByCreatedAtDesc(
                        company,
                        PageRequest.of(0, limit)
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =====================================================
    // MAPPER
    // =====================================================

    private AuditLogResponse toResponse(
            AuditLog log
    ) {

        return AuditLogResponse.builder()

                .id(log.getId())

                .companyId(
                        log.getCompany().getId()
                )

                .action(
                        log.getAction()
                )

                .entityType(
                        log.getEntityType()
                )

                .entityId(
                        log.getEntityId()
                )

                .description(
                        log.getDescription()
                )

                .performedBy(
                        log.getPerformedBy()
                )

                .createdAt(
                        log.getCreatedAt()
                )

                .build();
    }
}