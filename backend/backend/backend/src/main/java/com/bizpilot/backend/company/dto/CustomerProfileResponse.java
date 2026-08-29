package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.CustomerStatus;
import com.bizpilot.backend.company.enums.CustomerType;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CustomerProfileResponse {

    private Long id;

    private Long companyId;

    private String customerCode;

    private String name;

    private String businessName;

    private String email;

    private String phone;

    private String alternatePhone;

    private String address;

    private String city;

    private String state;

    private String postalCode;

    private String country;

    private String gstin;

    private CustomerType customerType;

    private CustomerStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}