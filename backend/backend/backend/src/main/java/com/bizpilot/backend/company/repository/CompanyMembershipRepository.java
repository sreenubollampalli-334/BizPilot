package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CompanyMembershipRepository
        extends JpaRepository<CompanyMembership, Long> {

    Optional<CompanyMembership> findByIdAndCompany(
            Long id,
            Company company
    );

    List<CompanyMembership> findByCompany(
            Company company
    );

    List<CompanyMembership> findByCompanyAndStatus(
            Company company,
            String status
    );

    // ==========================================
    // USER MEMBERSHIPS WITH ROLE
    // ==========================================

    @Query("""
            SELECT cm
            FROM CompanyMembership cm
            JOIN FETCH cm.role
            WHERE cm.user = :user
            AND cm.status = :status
            """)
    List<CompanyMembership> findByUserAndStatusWithRole(
            @Param("user") User user,
            @Param("status") String status
    );

    Optional<CompanyMembership> findByCompanyAndUser(
            Company company,
            User user
    );

    boolean existsByCompanyAndUser(
            Company company,
            User user
    );

    boolean existsByCompanyAndUserAndRole_NameAndStatus(
            Company company,
            User user,
            String roleName,
            String status
    );

    long countByCompanyAndRole_NameAndStatus(
            Company company,
            String roleName,
            String status
    );
    Optional<CompanyMembership> findByUserAndStatus(
            User user,
            String status
    );


}