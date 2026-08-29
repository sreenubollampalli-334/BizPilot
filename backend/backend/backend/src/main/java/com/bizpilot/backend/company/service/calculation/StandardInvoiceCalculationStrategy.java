package com.bizpilot.backend.company.service.calculation;

import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.entity.SalesOrderItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class StandardInvoiceCalculationStrategy
        implements InvoiceCalculationStrategy {

    @Override
    public InvoiceCalculationResult calculate(
            SalesOrder salesOrder) {

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal discountAmount = BigDecimal.ZERO;
        BigDecimal taxAmount = BigDecimal.ZERO;

        for (SalesOrderItem item :
                salesOrder.getItems()) {

            BigDecimal itemSubtotal =
                    item.getUnitPrice()
                            .multiply(
                                    BigDecimal.valueOf(
                                            item.getQuantity()
                                    )
                            );

            BigDecimal itemDiscount =
                    item.getDiscountAmount() == null
                            ? BigDecimal.ZERO
                            : item.getDiscountAmount();

            BigDecimal itemTax =
                    item.getTaxAmount() == null
                            ? BigDecimal.ZERO
                            : item.getTaxAmount();

            subtotal =
                    subtotal.add(itemSubtotal);

            discountAmount =
                    discountAmount.add(itemDiscount);

            taxAmount =
                    taxAmount.add(itemTax);
        }

        BigDecimal orderDiscount =
                salesOrder.getDiscountAmount() == null
                        ? BigDecimal.ZERO
                        : salesOrder.getDiscountAmount();

        /*
         * Sales Order already contains the order-level
         * discount. Add it to the item discounts.
         */
        discountAmount =
                discountAmount.add(orderDiscount);

        BigDecimal taxableAmount =
                subtotal.subtract(discountAmount);

        if (taxableAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Invoice taxable amount cannot be negative"
            );
        }

        BigDecimal grandTotal =
                taxableAmount.add(taxAmount)
                        .setScale(
                                2,
                                RoundingMode.HALF_UP
                        );

        return new InvoiceCalculationResult(
                subtotal.setScale(
                        2,
                        RoundingMode.HALF_UP
                ),
                discountAmount.setScale(
                        2,
                        RoundingMode.HALF_UP
                ),
                taxAmount.setScale(
                        2,
                        RoundingMode.HALF_UP
                ),
                grandTotal
        );
    }
}