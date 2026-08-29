package com.bizpilot.backend.inventory.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryResponse {

    private Long productId;

    private String sku;

    private String productName;

    private String unit;

    private BigDecimal currentStock;

    private BigDecimal minimumStock;

    private boolean lowStock;
}