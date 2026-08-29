package com.bizpilot.backend.payment.dto;

import com.bizpilot.backend.company.dto.CustomerPaymentResponse;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class RazorpayPaymentResponse {

    private boolean verified;

    private String message;

    private CustomerPaymentResponse payment;
}