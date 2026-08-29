package com.bizpilot.backend.company.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
public class UpdatePurchaseRequest {

    @NotNull(message = "Vendor is required")
    private Long vendorId;

    @NotNull(message = "Purchase date is required")
    private LocalDate purchaseDate;

    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Size(
            max = 500,
            message = "Notes cannot exceed 500 characters"
    )
    private String notes;

    @NotEmpty(
            message = "Purchase must contain at least one item"
    )
    @Valid
    private List<PurchaseItemRequest> items;
}