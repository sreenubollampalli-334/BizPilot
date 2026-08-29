package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@Getter
@Builder
public class ProfitLossResponse {

    private LocalDate startDate;

    private LocalDate endDate;

    private BigDecimal revenue;

    private BigDecimal expenses;

    private BigDecimal netProfit;

    private BigDecimal profitMargin;

    private Map<String, BigDecimal> expensesByCategory;
}