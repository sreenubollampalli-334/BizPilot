package com.bizpilot.backend.company.service.calculation;

import com.bizpilot.backend.company.entity.SalesOrder;

public interface InvoiceCalculationStrategy {

    InvoiceCalculationResult calculate(
            SalesOrder salesOrder
    );
}