package com.bizpilot.backend.company.strategy;

import com.bizpilot.backend.company.dto.PurchaseCalculationResult;
import com.bizpilot.backend.company.dto.PurchaseItemRequest;

import java.math.BigDecimal;
import java.util.List;

public interface PurchaseCalculationStrategy {

    PurchaseCalculationResult calculate(
            List<PurchaseItemRequest> items,
            BigDecimal purchaseDiscount
    );
}