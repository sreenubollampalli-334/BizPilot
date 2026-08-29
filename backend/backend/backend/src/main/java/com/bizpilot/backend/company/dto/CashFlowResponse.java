package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class CashFlowResponse {

    private LocalDate startDate;

    private LocalDate endDate;

    private BigDecimal cashIn;

    private BigDecimal cashOut;

    private BigDecimal netCashFlow;
}