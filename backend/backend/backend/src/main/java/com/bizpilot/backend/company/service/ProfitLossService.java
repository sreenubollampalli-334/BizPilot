package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.ProfitLossResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ExpenseRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProfitLossService {

    private final SalesOrderRepository salesOrderRepository;
    private final ExpenseRepository expenseRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    private Company getCompany(
            Long companyId,
            String email
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );

        if (
                user.getCompany() == null ||
                        !companyId.equals(
                                user.getCompany().getId()
                        )
        ) {
            throw new RuntimeException(
                    "You do not have access to this company"
            );
        }

        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }

    @Transactional(readOnly = true)
    public ProfitLossResponse getProfitLoss(
            Long companyId,
            LocalDate startDate,
            LocalDate endDate,
            String email
    ) {

        if (startDate == null || endDate == null) {
            throw new RuntimeException(
                    "Start date and end date are required"
            );
        }

        if (startDate.isAfter(endDate)) {
            throw new RuntimeException(
                    "Start date cannot be after end date"
            );
        }

        Company company =
                getCompany(
                        companyId,
                        email
                );

        BigDecimal revenue =
                salesOrderRepository
                        .getRevenueBetween(
                                company,
                                startDate,
                                endDate
                        );

        BigDecimal expenses =
                expenseRepository
                        .getTotalExpensesBetween(
                                company,
                                startDate,
                                endDate
                        );

        if (revenue == null) {
            revenue = BigDecimal.ZERO;
        }

        if (expenses == null) {
            expenses = BigDecimal.ZERO;
        }

        BigDecimal netProfit =
                revenue.subtract(expenses);

        BigDecimal profitMargin =
                BigDecimal.ZERO;

        if (revenue.compareTo(BigDecimal.ZERO) > 0) {

            profitMargin =
                    netProfit
                            .multiply(
                                    BigDecimal.valueOf(100)
                            )
                            .divide(
                                    revenue,
                                    2,
                                    RoundingMode.HALF_UP
                            );
        }

        Map<String, BigDecimal>
                expensesByCategory =
                new LinkedHashMap<>();

        List<Object[]> categoryResults =
                expenseRepository
                        .getExpensesByCategory(
                                company,
                                startDate,
                                endDate
                        );

        for (Object[] row : categoryResults) {

            String category =
                    (String) row[0];

            BigDecimal amount =
                    (BigDecimal) row[1];

            expensesByCategory.put(
                    category,
                    amount
            );
        }

        return ProfitLossResponse
                .builder()
                .startDate(startDate)
                .endDate(endDate)
                .revenue(revenue)
                .expenses(expenses)
                .netProfit(netProfit)
                .profitMargin(profitMargin)
                .expensesByCategory(
                        expensesByCategory
                )
                .build();
    }

    public ProfitLossResponse getCurrentMonth(
            Long companyId,
            String email
    ) {

        LocalDate today =
                LocalDate.now();

        LocalDate start =
                today.withDayOfMonth(1);

        LocalDate end =
                today;

        return getProfitLoss(
                companyId,
                start,
                end,
                email
        );
    }

    public ProfitLossResponse getCurrentYear(
            Long companyId,
            String email
    ) {

        LocalDate today =
                LocalDate.now();

        LocalDate start =
                today.withDayOfYear(1);

        LocalDate end =
                today;

        return getProfitLoss(
                companyId,
                start,
                end,
                email
        );
    }
}