package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class SalesOrderResponse {

    private Long id;

    private Long companyId;

    private String orderNumber;

    private Long customerId;

    private String customerName;

    private LocalDate orderDate;

    private BigDecimal subtotal;

    private BigDecimal discountAmount;

    private BigDecimal taxAmount;

    private BigDecimal grandTotal;

    private SalesOrderStatus status;

    private PaymentStatus paymentStatus;

    private String notes;

    private List<SalesOrderItemResponse> items;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}