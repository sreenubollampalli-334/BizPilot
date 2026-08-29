package com.bizpilot.backend.inventory.dto;

import com.bizpilot.backend.inventory.enums.StockMovementType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockMovementResponse {

    private Long id;

    private Long productId;

    private String sku;

    private String productName;

    private StockMovementType movementType;

    private BigDecimal quantity;

    private BigDecimal previousStock;

    private BigDecimal newStock;

    private String reason;

    private String reference;

    private LocalDateTime createdAt;
}