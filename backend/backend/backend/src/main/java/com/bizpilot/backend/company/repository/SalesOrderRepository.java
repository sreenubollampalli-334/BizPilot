package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

public interface SalesOrderRepository
        extends JpaRepository<SalesOrder, Long> {

    Optional<SalesOrder> findByIdAndCompany(
            Long id,
            Company company
    );

    Optional<SalesOrder> findByCompanyAndOrderNumber(
            Company company,
            String orderNumber
    );

    List<SalesOrder> findByCompany(
            Company company
    );

    List<SalesOrder> findByCompanyAndCustomer(
            Company company,
            Customer customer
    );

    List<SalesOrder> findByCompanyAndStatus(
            Company company,
            SalesOrderStatus status
    );

    boolean existsByCompanyAndOrderNumber(
            Company company,
            String orderNumber
    );

    // =========================================================
    // FINANCIAL ANALYTICS
    // =========================================================

    List<SalesOrder> findByCompanyAndOrderDateBetween(
            Company company,
            LocalDate startDate,
            LocalDate endDate
    );
    @Query("""
        SELECT COALESCE(SUM(s.grandTotal), 0)
        FROM SalesOrder s
        WHERE s.company = :company
        AND s.orderDate BETWEEN :startDate AND :endDate
        AND s.status IN (
            com.bizpilot.backend.company.enums.SalesOrderStatus.CONFIRMED,
            com.bizpilot.backend.company.enums.SalesOrderStatus.DELIVERED,
            com.bizpilot.backend.company.enums.SalesOrderStatus.COMPLETED
        )
        """)
    BigDecimal getRevenueBetween(
            @Param("company") Company company,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    @Query("""
    SELECT
        MONTH(s.orderDate),
        COALESCE(SUM(s.grandTotal), 0)
    FROM SalesOrder s
    WHERE s.company = :company
      AND s.orderDate BETWEEN :startDate AND :endDate
      AND s.status IN (
          com.bizpilot.backend.company.enums.SalesOrderStatus.CONFIRMED,
          com.bizpilot.backend.company.enums.SalesOrderStatus.DELIVERED,
          com.bizpilot.backend.company.enums.SalesOrderStatus.COMPLETED
      )
    GROUP BY MONTH(s.orderDate)
    ORDER BY MONTH(s.orderDate)
    """)
    List<Object[]> getMonthlyRevenue(
            @Param("company") Company company,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    long countByCompanyAndStatus(
            Company company,
            SalesOrderStatus status
    );
    List<SalesOrder> findByCustomerOrderByOrderDateDesc(
            Customer customer,
            Pageable pageable
    );
    long countByCustomer(
            Customer customer
    );
    long countByCustomerAndStatusIn(
            Customer customer,
            List<SalesOrderStatus> statuses
    );
    Optional<SalesOrder> findByIdAndCustomer(
            Long id,
            Customer customer
    );
}