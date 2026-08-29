package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateExpenseRequest;
import com.bizpilot.backend.company.dto.ExpenseResponse;
import com.bizpilot.backend.company.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(
        "/api/companies/{companyId}/expenses"
)
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class ExpenseController {

    private final ExpenseService expenseService;


    @PostMapping
    public ResponseEntity<ExpenseResponse> createExpense(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateExpenseRequest request,
            Authentication authentication
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        expenseService.createExpense(
                                companyId,
                                request,
                                authentication.getName()
                        )
                );
    }


    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getExpenses(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                expenseService.getExpenses(
                        companyId,
                        authentication.getName()
                )
        );
    }


    @GetMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> getExpense(
            @PathVariable Long companyId,
            @PathVariable Long expenseId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                expenseService.getExpense(
                        companyId,
                        expenseId,
                        authentication.getName()
                )
        );
    }


    @PutMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponse> updateExpense(
            @PathVariable Long companyId,
            @PathVariable Long expenseId,
            @Valid @RequestBody CreateExpenseRequest request,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                expenseService.updateExpense(
                        companyId,
                        expenseId,
                        request,
                        authentication.getName()
                )
        );
    }


    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(
            @PathVariable Long companyId,
            @PathVariable Long expenseId,
            Authentication authentication
    ) {

        expenseService.deleteExpense(
                companyId,
                expenseId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }


    @GetMapping("/summary/total")
    public ResponseEntity<BigDecimal> getTotalExpenses(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                expenseService.getTotalExpenses(
                        companyId,
                        authentication.getName()
                )
        );
    }


    @GetMapping("/summary/current-month")
    public ResponseEntity<BigDecimal> getCurrentMonthExpenses(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                expenseService.getCurrentMonthExpenses(
                        companyId,
                        authentication.getName()
                )
        );
    }
}