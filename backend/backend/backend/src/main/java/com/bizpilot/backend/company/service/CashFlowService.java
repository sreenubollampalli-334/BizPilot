package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CashFlowResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerPaymentRepository;
import com.bizpilot.backend.company.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class CashFlowService {

    private final CustomerPaymentRepository customerPaymentRepository;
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
    public CashFlowResponse getCashFlow(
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

        BigDecimal cashIn =
                customerPaymentRepository
                        .getTotalPaymentsBetween(
                                company,
                                startDate,
                                endDate
                        );

        BigDecimal cashOut =
                expenseRepository
                        .getTotalExpensesBetween(
                                company,
                                startDate,
                                endDate
                        );

        if (cashIn == null) {
            cashIn = BigDecimal.ZERO;
        }

        if (cashOut == null) {
            cashOut = BigDecimal.ZERO;
        }

        BigDecimal netCashFlow =
                cashIn.subtract(cashOut);

        return CashFlowResponse
                .builder()
                .startDate(startDate)
                .endDate(endDate)
                .cashIn(cashIn)
                .cashOut(cashOut)
                .netCashFlow(netCashFlow)
                .build();
    }

    @Transactional(readOnly = true)
    public CashFlowResponse getCurrentMonth(
            Long companyId,
            String email
    ) {

        LocalDate today =
                LocalDate.now();

        LocalDate start =
                today.withDayOfMonth(1);

        return getCashFlow(
                companyId,
                start,
                today,
                email
        );
    }

    @Transactional(readOnly = true)
    public CashFlowResponse getCurrentYear(
            Long companyId,
            String email
    ) {

        LocalDate today =
                LocalDate.now();

        LocalDate start =
                today.withDayOfYear(1);

        return getCashFlow(
                companyId,
                start,
                today,
                email
        );
    }
}