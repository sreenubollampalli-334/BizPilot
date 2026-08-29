package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PaymentStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class PaymentSummaryResponse {

    private Long purchaseId;

    private String purchaseNumber;

    private BigDecimal grandTotal;

    private BigDecimal totalPaid;

    private BigDecimal outstandingAmount;

    private PaymentStatus paymentStatus;
}