package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.SupplierStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class SupplierResponse {

    private Long id;

    private Long companyId;

    private String name;

    private String email;

    private String phone;

    private String address;

    private String city;

    private String state;

    private String postalCode;

    private String country;

    private String contactPerson;

    private String taxNumber;

    private String paymentTerms;

    private SupplierStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}