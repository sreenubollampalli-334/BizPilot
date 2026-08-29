package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.PurchaseStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class PurchaseResponse {

    private Long id;

    private Long companyId;

    private String purchaseNumber;

    private Long vendorId;

    private String vendorName;

    private LocalDate purchaseDate;

    private PurchaseStatus status;

    private PaymentStatus paymentStatus;

    private BigDecimal subtotal;

    private BigDecimal discountAmount;

    private BigDecimal taxAmount;

    private BigDecimal grandTotal;

    private String notes;

    private List<PurchaseItemResponse> items;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}