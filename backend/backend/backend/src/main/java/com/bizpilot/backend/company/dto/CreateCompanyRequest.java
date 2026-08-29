package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateCompanyRequest {

    @NotBlank(message = "Company name is required")
    @Size(min = 2, max = 150,
            message = "Company name must be between 2 and 150 characters")
    private String name;

    @NotBlank(message = "Company email is required")
    @Email(message = "Please provide a valid company email")
    private String email;

    @Size(max = 20,
            message = "Phone number cannot exceed 20 characters")
    private String phone;

    @Size(max = 255)
    private String address;

    @Size(max = 100)
    private String city;

    @Size(max = 100)
    private String state;

    @Size(max = 20)
    private String postalCode;

    @Size(max = 100)
    private String country;
}