package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.PaymentMethod;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class VendorPaymentHistoryResponse {

    private Long paymentId;

    private String paymentNumber;

    private Long purchaseId;

    private String purchaseNumber;

    private BigDecimal amount;

    private LocalDate paymentDate;

    private PaymentMethod paymentMethod;

    private String referenceNumber;
}