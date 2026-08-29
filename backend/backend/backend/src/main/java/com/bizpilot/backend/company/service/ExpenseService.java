package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateExpenseRequest;
import com.bizpilot.backend.company.dto.ExpenseResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Expense;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;

    private Company getCompanyForUser(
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

    @Transactional
    public ExpenseResponse createExpense(
            Long companyId,
            CreateExpenseRequest request,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        Expense expense =
                Expense.builder()
                        .company(company)
                        .category(request.category())
                        .amount(request.amount())
                        .expenseDate(request.expenseDate())
                        .paymentMethod(request.paymentMethod())
                        .description(request.description())
                        .reference(request.reference())
                        .build();

        return toResponse(
                expenseRepository.save(expense)
        );
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpenses(
            Long companyId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        return expenseRepository
                .findByCompanyOrderByExpenseDateDesc(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ExpenseResponse getExpense(
            Long companyId,
            Long expenseId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        Expense expense =
                expenseRepository
                        .findByIdAndCompany(
                                expenseId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Expense not found"
                                )
                        );

        return toResponse(expense);
    }

    @Transactional
    public ExpenseResponse updateExpense(
            Long companyId,
            Long expenseId,
            CreateExpenseRequest request,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        Expense expense =
                expenseRepository
                        .findByIdAndCompany(
                                expenseId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Expense not found"
                                )
                        );

        expense.setCategory(
                request.category()
        );

        expense.setAmount(
                request.amount()
        );

        expense.setExpenseDate(
                request.expenseDate()
        );

        expense.setPaymentMethod(
                request.paymentMethod()
        );

        expense.setDescription(
                request.description()
        );

        expense.setReference(
                request.reference()
        );

        return toResponse(
                expenseRepository.save(expense)
        );
    }

    @Transactional
    public void deleteExpense(
            Long companyId,
            Long expenseId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        Expense expense =
                expenseRepository
                        .findByIdAndCompany(
                                expenseId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Expense not found"
                                )
                        );

        expenseRepository.delete(expense);
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalExpenses(
            Long companyId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        return expenseRepository
                .getTotalExpenses(company);
    }

    @Transactional(readOnly = true)
    public BigDecimal getCurrentMonthExpenses(
            Long companyId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );

        LocalDate today =
                LocalDate.now();

        LocalDate start =
                today.withDayOfMonth(1);

        LocalDate end =
                start
                        .plusMonths(1)
                        .minusDays(1);

        return expenseRepository
                .getTotalExpensesBetween(
                        company,
                        start,
                        end
                );
    }

    private ExpenseResponse toResponse(
            Expense expense
    ) {

        return ExpenseResponse.builder()

                .id(expense.getId())

                .companyId(
                        expense
                                .getCompany()
                                .getId()
                )

                .category(
                        expense.getCategory()
                )

                .amount(
                        expense.getAmount()
                )

                .expenseDate(
                        expense.getExpenseDate()
                )

                .paymentMethod(
                        expense.getPaymentMethod()
                )

                .description(
                        expense.getDescription()
                )

                .reference(
                        expense.getReference()
                )

                .createdAt(
                        expense.getCreatedAt()
                )

                .updatedAt(
                        expense.getUpdatedAt()
                )

                .build();
    }
}