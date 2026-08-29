package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class LowStockProductResponse {

    private Long id;

    private String sku;

    private String name;

    private String unit;

    private BigDecimal currentStock;

    private BigDecimal minimumStock;

    private String category;
}