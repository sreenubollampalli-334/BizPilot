package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class MonthlyFinancialResponse {

    private String month;

    private BigDecimal sales;

    private BigDecimal invoiced;

    private BigDecimal payments;
}