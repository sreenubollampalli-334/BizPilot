package com.bizpilot.backend.payment.gateway;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class RazorpayPaymentGateway
        implements PaymentGateway {

    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    @Override
    public PaymentOrderResult createOrder(
            Long invoiceId,
            String invoiceNumber,
            BigDecimal amount) {

        System.out.println("========== RAZORPAY GATEWAY ==========");
        System.out.println("Invoice ID: " + invoiceId);
        System.out.println("Invoice Number: " + invoiceNumber);
        System.out.println("Amount INR: " + amount);

        try {

            if (amount == null ||
                    amount.compareTo(BigDecimal.ZERO) <= 0) {

                throw new IllegalArgumentException(
                        "Payment amount must be greater than zero"
                );
            }

            long amountInPaise =
                    amount
                            .setScale(2, RoundingMode.HALF_UP)
                            .movePointRight(2)
                            .longValueExact();

            System.out.println(
                    "Amount Paise: " + amountInPaise
            );

            String receipt =
                    "INV-" + invoiceId + "-" + invoiceNumber;

            JSONObject orderRequest = new JSONObject();

            orderRequest.put(
                    "amount",
                    amountInPaise
            );

            orderRequest.put(
                    "currency",
                    "INR"
            );

            orderRequest.put(
                    "receipt",
                    receipt
            );

            System.out.println(
                    "Receipt: " + receipt
            );

            System.out.println(
                    "Calling Razorpay API..."
            );

            Order order =
                    razorpayClient.orders.create(
                            orderRequest
                    );

            System.out.println(
                    "========== RAZORPAY ORDER CREATED =========="
            );

            System.out.println(
                    "Order ID: " + order.get("id")
            );

            System.out.println(
                    "Order Amount: " + order.get("amount")
            );

            System.out.println(
                    "Order Currency: " + order.get("currency")
            );

            System.out.println(
                    "Order Receipt: " + order.get("receipt")
            );

            return new PaymentOrderResult(
                    order.get("id"),
                    order.get("currency"),
                    Long.valueOf(
                            order.get("amount").toString()
                    ),
                    order.get("receipt")
            );

        } catch (Exception e) {

            System.out.println(
                    "========== RAZORPAY ORDER FAILED =========="
            );

            System.out.println(
                    "Exception Type: "
                            + e.getClass().getName()
            );

            System.out.println(
                    "Message: "
                            + e.getMessage()
            );

            e.printStackTrace();

            System.out.println(
                    "============================================"
            );

            throw new RuntimeException(
                    "Failed to create Razorpay order: "
                            + e.getMessage(),
                    e
            );
        }
    }

    @Override
    public boolean verifyPayment(
            String orderId,
            String paymentId,
            String signature) {

        try {

            JSONObject attributes =
                    new JSONObject();

            attributes.put(
                    "razorpay_order_id",
                    orderId
            );

            attributes.put(
                    "razorpay_payment_id",
                    paymentId
            );

            attributes.put(
                    "razorpay_signature",
                    signature
            );

            return Utils.verifyPaymentSignature(
                    attributes,
                    keySecret
            );

        } catch (Exception e) {

            return false;
        }
    }
}