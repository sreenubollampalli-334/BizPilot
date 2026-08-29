package com.bizpilot.backend.payment.gateway;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PaymentOrderResult {

    private String orderId;

    private String currency;

    private Long amount;

    private String receipt;
}