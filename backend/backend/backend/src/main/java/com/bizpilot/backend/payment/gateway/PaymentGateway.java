package com.bizpilot.backend.payment.gateway;

import java.math.BigDecimal;

public interface PaymentGateway {

    PaymentOrderResult createOrder(
            Long invoiceId,
            String invoiceNumber,
            BigDecimal amount
    );

    boolean verifyPayment(
            String orderId,
            String paymentId,
            String signature
    );
}