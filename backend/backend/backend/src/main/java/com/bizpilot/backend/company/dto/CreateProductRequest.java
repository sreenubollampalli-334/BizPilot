package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class CreateProductRequest {

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotBlank(message = "SKU is required")
    @Size(
            max = 50,
            message = "SKU cannot exceed 50 characters"
    )
    private String sku;

    @NotBlank(message = "Product name is required")
    @Size(
            max = 150,
            message = "Product name cannot exceed 150 characters"
    )
    private String name;

    @Size(
            max = 500,
            message = "Description cannot exceed 500 characters"
    )
    private String description;

    @NotBlank(message = "Unit is required")
    @Size(
            max = 20,
            message = "Unit cannot exceed 20 characters"
    )
    private String unit;

    @NotNull(message = "Purchase price is required")
    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Purchase price cannot be negative"
    )
    private BigDecimal purchasePrice;

    @NotNull(message = "Selling price is required")
    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Selling price cannot be negative"
    )
    private BigDecimal sellingPrice;

    @NotNull(message = "Minimum stock is required")
    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Minimum stock cannot be negative"
    )
    private BigDecimal minimumStock;
}