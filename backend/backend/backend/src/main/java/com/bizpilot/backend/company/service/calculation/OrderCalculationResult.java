package com.bizpilot.backend.company.service.calculation;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@AllArgsConstructor
public class OrderCalculationResult {

    private final BigDecimal subtotal;
    private final BigDecimal discountAmount;
    private final BigDecimal taxAmount;
    private final BigDecimal grandTotal;
    private final List<ItemCalculationResult> items;
}