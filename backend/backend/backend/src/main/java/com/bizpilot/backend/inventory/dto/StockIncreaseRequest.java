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
public class StockIncreaseRequest {

    @NotNull(message = "Quantity is required")
    @DecimalMin(
            value = "0.001",
            message = "Quantity must be greater than zero"
    )
    private BigDecimal quantity;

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