package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class SalesPerformanceResponse {

    private List<String> labels;

    private List<BigDecimal> values;

    private BigDecimal totalSales;
}