package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.SupplierPaymentMethod;
import jakarta.validation.constraints.*;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateSupplierPaymentRequest {

    @NotNull(message = "Supplier ID is required")
    private Long supplierId;

    @NotNull(message = "Purchase order ID is required")
    private Long purchaseOrderId;

    @NotBlank(message = "Payment number is required")
    @Size(max = 50)
    private String paymentNumber;

    @NotNull(message = "Payment date is required")
    private LocalDate paymentDate;

    @NotNull(message = "Payment amount is required")
    @DecimalMin(
            value = "0.01",
            message = "Payment amount must be greater than zero"
    )
    private BigDecimal amount;

    @NotNull(message = "Payment method is required")
    private SupplierPaymentMethod paymentMethod;

    @Size(max = 150)
    private String referenceNumber;

    @Size(max = 500)
    private String notes;
}