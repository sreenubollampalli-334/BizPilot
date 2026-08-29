package com.bizpilot.backend.payment.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class RazorpayOrderResponse {

    private Long invoiceId;

    private String invoiceNumber;

    private String razorpayOrderId;

    private Long amount;

    private String currency;

    private String receipt;
}