package com.bizpilot.backend.company.service.calculation;

import com.bizpilot.backend.company.dto.SalesOrderItemRequest;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Component
public class StandardOrderCalculationStrategy
        implements OrderCalculationStrategy {

    @Override
    public OrderCalculationResult calculate(
            List<SalesOrderItemRequest> items,
            List<BigDecimal> unitPrices,
            BigDecimal orderDiscount) {

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;

        List<ItemCalculationResult> itemResults =
                new ArrayList<>();

        for (int i = 0; i < items.size(); i++) {

            SalesOrderItemRequest item = items.get(i);

            BigDecimal unitPrice =
                    unitPrices.get(i);

            BigDecimal itemSubtotal =
                    unitPrice.multiply(
                            BigDecimal.valueOf(
                                    item.getQuantity()
                            )
                    );

            BigDecimal itemDiscount =
                    item.getDiscountAmount() == null
                            ? BigDecimal.ZERO
                            : item.getDiscountAmount();

            if (itemDiscount.compareTo(itemSubtotal) > 0) {
                throw new IllegalArgumentException(
                        "Item discount cannot exceed item subtotal"
                );
            }

            BigDecimal taxableAmount =
                    itemSubtotal.subtract(itemDiscount);

            BigDecimal taxRate =
                    item.getTaxRate() == null
                            ? BigDecimal.ZERO
                            : item.getTaxRate();

            BigDecimal taxAmount =
                    taxableAmount
                            .multiply(taxRate)
                            .divide(
                                    BigDecimal.valueOf(100),
                                    2,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal itemTotal =
                    taxableAmount.add(taxAmount);

            subtotal =
                    subtotal.add(itemSubtotal);

            totalTax =
                    totalTax.add(taxAmount);

            itemResults.add(
                    new ItemCalculationResult(
                            itemSubtotal,
                            itemDiscount,
                            taxAmount,
                            itemTotal
                    )
            );
        }

        BigDecimal safeOrderDiscount =
                orderDiscount == null
                        ? BigDecimal.ZERO
                        : orderDiscount;

        if (safeOrderDiscount.compareTo(subtotal) > 0) {
            throw new IllegalArgumentException(
                    "Order discount cannot exceed subtotal"
            );
        }

        BigDecimal grandTotal =
                subtotal
                        .subtract(safeOrderDiscount)
                        .add(totalTax);

        return new OrderCalculationResult(
                subtotal,
                safeOrderDiscount,
                totalTax,
                grandTotal,
                itemResults
        );
    }
}