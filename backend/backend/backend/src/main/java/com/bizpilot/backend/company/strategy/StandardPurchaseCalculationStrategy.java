package com.bizpilot.backend.company.strategy;

import com.bizpilot.backend.company.dto.PurchaseCalculationResult;
import com.bizpilot.backend.company.dto.PurchaseItemCalculationResult;
import com.bizpilot.backend.company.dto.PurchaseItemRequest;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Component
public class StandardPurchaseCalculationStrategy
        implements PurchaseCalculationStrategy {

    private static final int MONEY_SCALE = 2;
    private static final int QUANTITY_SCALE = 3;

    @Override
    public PurchaseCalculationResult calculate(
            List<PurchaseItemRequest> items,
            BigDecimal purchaseDiscount) {

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal itemDiscountTotal = BigDecimal.ZERO;
        BigDecimal taxTotal = BigDecimal.ZERO;

        List<PurchaseItemCalculationResult> calculatedItems =
                new ArrayList<>();

        for (PurchaseItemRequest item : items) {

            BigDecimal quantity =
                    item.getQuantity()
                            .setScale(
                                    QUANTITY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal unitPrice =
                    item.getUnitPrice()
                            .setScale(
                                    MONEY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal itemDiscount =
                    item.getDiscountAmount() == null
                            ? BigDecimal.ZERO
                            : item.getDiscountAmount()
                            .setScale(
                                    MONEY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal taxRate =
                    item.getTaxRate() == null
                            ? BigDecimal.ZERO
                            : item.getTaxRate()
                            .setScale(
                                    MONEY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal itemSubtotal =
                    quantity.multiply(unitPrice)
                            .setScale(
                                    MONEY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            if (itemDiscount.compareTo(itemSubtotal) > 0) {
                throw new IllegalArgumentException(
                        "Item discount cannot exceed item subtotal"
                );
            }

            BigDecimal taxableAmount =
                    itemSubtotal.subtract(itemDiscount);

            BigDecimal taxAmount =
                    taxableAmount
                            .multiply(taxRate)
                            .divide(
                                    BigDecimal.valueOf(100),
                                    MONEY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            BigDecimal totalAmount =
                    taxableAmount
                            .add(taxAmount)
                            .setScale(
                                    MONEY_SCALE,
                                    RoundingMode.HALF_UP
                            );

            subtotal =
                    subtotal.add(itemSubtotal);

            itemDiscountTotal =
                    itemDiscountTotal.add(itemDiscount);

            taxTotal =
                    taxTotal.add(taxAmount);

            calculatedItems.add(
                    PurchaseItemCalculationResult.builder()
                            .quantity(quantity)
                            .unitPrice(unitPrice)
                            .discountAmount(itemDiscount)
                            .taxRate(taxRate)
                            .taxAmount(taxAmount)
                            .totalAmount(totalAmount)
                            .build()
            );
        }

        BigDecimal orderDiscount =
                purchaseDiscount == null
                        ? BigDecimal.ZERO
                        : purchaseDiscount
                        .setScale(
                                MONEY_SCALE,
                                RoundingMode.HALF_UP
                        );

        BigDecimal totalDiscount =
                itemDiscountTotal
                        .add(orderDiscount);

        BigDecimal taxablePurchaseAmount =
                subtotal.subtract(totalDiscount);

        if (taxablePurchaseAmount.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Purchase discount cannot exceed purchase subtotal"
            );
        }

        BigDecimal grandTotal =
                taxablePurchaseAmount
                        .add(taxTotal)
                        .setScale(
                                MONEY_SCALE,
                                RoundingMode.HALF_UP
                        );

        return PurchaseCalculationResult.builder()
                .subtotal(
                        subtotal.setScale(
                                MONEY_SCALE,
                                RoundingMode.HALF_UP
                        )
                )
                .discountAmount(totalDiscount)
                .taxAmount(
                        taxTotal.setScale(
                                MONEY_SCALE,
                                RoundingMode.HALF_UP
                        )
                )
                .grandTotal(grandTotal)
                .items(calculatedItems)
                .build();
    }
}