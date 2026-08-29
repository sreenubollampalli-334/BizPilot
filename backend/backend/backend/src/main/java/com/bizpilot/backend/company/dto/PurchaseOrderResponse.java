package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PurchaseOrderStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class PurchaseOrderResponse {

    private Long id;

    private Long companyId;

    private Long supplierId;

    private String supplierName;

    private String supplierEmail;

    private String purchaseOrderNumber;

    private LocalDate orderDate;

    private LocalDate expectedDeliveryDate;

    private BigDecimal subtotal;

    private BigDecimal discountAmount;

    private BigDecimal taxAmount;

    private BigDecimal grandTotal;

    private PurchaseOrderStatus status;

    private String notes;

    private List<PurchaseOrderItemResponse> items;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}