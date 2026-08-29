package com.bizpilot.backend.company.service.calculation;

import com.bizpilot.backend.company.dto.SalesOrderItemRequest;

import java.math.BigDecimal;
import java.util.List;

public interface OrderCalculationStrategy {

    OrderCalculationResult calculate(
            List<SalesOrderItemRequest> items,
            List<BigDecimal> unitPrices,
            BigDecimal orderDiscount
    );
}