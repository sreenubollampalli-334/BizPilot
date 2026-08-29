package com.bizpilot.backend.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockAdjustmentRequest {

    @NotNull(message = "Adjusted stock is required")
    @DecimalMin(
            value = "0.000",
            message = "Adjusted stock cannot be negative"
    )
    private BigDecimal adjustedStock;

    @Size(
            max = 500,
            message = "Reason cannot exceed 500 characters"
    )
    private String reason;

    @Size(
            max = 100,
            message = "Reference cannot exceed 100 characters"
    )
    private String reference;
}