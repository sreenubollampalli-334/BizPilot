package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.VendorStatus;
import com.bizpilot.backend.company.enums.VendorType;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class VendorResponse {

    private Long id;

    private Long companyId;

    private String vendorCode;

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

    private VendorType vendorType;

    private VendorStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}