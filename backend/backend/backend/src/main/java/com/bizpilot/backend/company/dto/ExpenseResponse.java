package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.ExpensePaymentMethod;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class ExpenseResponse {

    private Long id;

    private Long companyId;

    private String category;

    private BigDecimal amount;

    private LocalDate expenseDate;

    private ExpensePaymentMethod paymentMethod;

    private String description;

    private String reference;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}