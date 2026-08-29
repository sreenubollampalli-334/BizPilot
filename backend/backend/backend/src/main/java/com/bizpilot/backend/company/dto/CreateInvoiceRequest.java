package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class CreateInvoiceRequest {

    @NotNull(message = "Sales order ID is required")
    private Long salesOrderId;

    private LocalDate dueDate;

    private String notes;
}