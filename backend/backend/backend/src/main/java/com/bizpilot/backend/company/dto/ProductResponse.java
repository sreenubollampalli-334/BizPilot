package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.ProductStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class ProductResponse {

    private Long id;

    private Long companyId;

    private Long categoryId;

    private String categoryName;

    private String sku;

    private String name;

    private String description;

    private String unit;

    private BigDecimal purchasePrice;

    private BigDecimal sellingPrice;

    private BigDecimal currentStock;

    private BigDecimal minimumStock;

    private boolean lowStock;

    private ProductStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}