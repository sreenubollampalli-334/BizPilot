package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class PurchaseOrderItemRequest {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private BigDecimal quantity;

    @NotNull(message = "Unit price is required")
    @DecimalMin(
            value = "0.00",
            inclusive = true,
            message = "Unit price cannot be negative"
    )
    private BigDecimal unitPrice;

    @DecimalMin(
            value = "0.00",
            inclusive = true,
            message = "Discount cannot be negative"
    )
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @DecimalMin(
            value = "0.00",
            inclusive = true,
            message = "Tax cannot be negative"
    )
    private BigDecimal taxAmount = BigDecimal.ZERO;
}