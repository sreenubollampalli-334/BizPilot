package com.bizpilot.backend.company.dto;

import com.bizpilot.backend.company.enums.CustomerType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateCustomerRequest {

    @NotBlank(message = "Customer name is required")
    @Size(max = 150, message = "Customer name cannot exceed 150 characters")
    private String name;

    @Size(max = 200, message = "Business name cannot exceed 200 characters")
    private String businessName;

    @Email(message = "Invalid email format")
    @Size(max = 150, message = "Email cannot exceed 150 characters")
    private String email;

    @Size(max = 20, message = "Phone cannot exceed 20 characters")
    private String phone;

    @Size(max = 20, message = "Alternate phone cannot exceed 20 characters")
    private String alternatePhone;

    @Size(max = 300, message = "Address cannot exceed 300 characters")
    private String address;

    @Size(max = 100, message = "City cannot exceed 100 characters")
    private String city;

    @Size(max = 100, message = "State cannot exceed 100 characters")
    private String state;

    @Size(max = 20, message = "Postal code cannot exceed 20 characters")
    private String postalCode;

    @Size(max = 100, message = "Country cannot exceed 100 characters")
    private String country;

    @Pattern(
            regexp = "^$|^[0-9A-Z]{15}$",
            message = "GSTIN must contain exactly 15 uppercase letters/numbers"
    )
    private String gstin;

    @NotNull(message = "Customer type is required")
    private CustomerType customerType;
}