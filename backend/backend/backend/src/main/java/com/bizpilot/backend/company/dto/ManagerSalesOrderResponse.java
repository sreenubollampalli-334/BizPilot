package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class ManagerSalesOrderResponse {

    private Long id;

    private String orderNumber;

    private String customerName;

    private LocalDate orderDate;

    private BigDecimal grandTotal;

    private String status;
}