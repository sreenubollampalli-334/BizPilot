package com.bizpilot.backend.company.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
public class CreateSalesOrderRequest {

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Order date is required")
    private LocalDate orderDate;

    private BigDecimal discountAmount = BigDecimal.ZERO;

    private String notes;

    @NotEmpty(message = "Order must contain at least one item")
    @Valid
    private List<SalesOrderItemRequest> items;
}