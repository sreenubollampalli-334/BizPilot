package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ExpenseRepository
        extends JpaRepository<Expense, Long> {

    List<Expense> findByCompanyOrderByExpenseDateDesc(
            Company company
    );

    Optional<Expense> findByIdAndCompany(
            Long id,
            Company company
    );

    List<Expense> findByCompanyAndCategoryOrderByExpenseDateDesc(
            Company company,
            String category
    );

    List<Expense> findByCompanyAndExpenseDateBetweenOrderByExpenseDateDesc(
            Company company,
            LocalDate startDate,
            LocalDate endDate
    );

    @Query("""
            SELECT COALESCE(SUM(e.amount), 0)
            FROM Expense e
            WHERE e.company = :company
            """)
    BigDecimal getTotalExpenses(
            @Param("company") Company company
    );

    @Query("""
            SELECT COALESCE(SUM(e.amount), 0)
            FROM Expense e
            WHERE e.company = :company
            AND e.expenseDate BETWEEN :startDate AND :endDate
            """)
    BigDecimal getTotalExpensesBetween(
            @Param("company") Company company,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
    @Query("""
        SELECT e.category, COALESCE(SUM(e.amount), 0)
        FROM Expense e
        WHERE e.company = :company
        AND e.expenseDate BETWEEN :startDate AND :endDate
        GROUP BY e.category
        ORDER BY SUM(e.amount) DESC
        """)
    List<Object[]> getExpensesByCategory(
            @Param("company") Company company,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

}