package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.ExpensePaymentMethod;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateExpenseRequest(

        @NotBlank(message = "Category is required")
        @Size(max = 100)
        String category,

        @NotNull(message = "Amount is required")
        @DecimalMin(
                value = "0.01",
                message = "Amount must be greater than zero"
        )
        BigDecimal amount,

        @NotNull(message = "Expense date is required")
        LocalDate expenseDate,

        @NotNull(message = "Payment method is required")
        ExpensePaymentMethod paymentMethod,

        @Size(max = 500)
        String description,

        @Size(max = 100)
        String reference
) {
}