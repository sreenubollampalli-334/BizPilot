package com.bizpilot.backend.company.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateSupplierRequest {


    @NotBlank(
            message = "Supplier name is required"
    )
    @Size(
            max = 150,
            message = "Supplier name cannot exceed 150 characters"
    )
    private String name;


    @Email(
            message = "Please provide a valid email"
    )
    @Size(
            max = 150,
            message = "Email cannot exceed 150 characters"
    )
    private String email;


    @Size(
            max = 30,
            message = "Phone cannot exceed 30 characters"
    )
    private String phone;


    @Size(
            max = 255,
            message = "Address cannot exceed 255 characters"
    )
    private String address;


    @Size(
            max = 100,
            message = "City cannot exceed 100 characters"
    )
    private String city;


    @Size(
            max = 100,
            message = "State cannot exceed 100 characters"
    )
    private String state;


    @Size(
            max = 20,
            message = "Postal code cannot exceed 20 characters"
    )
    private String postalCode;


    @Size(
            max = 100,
            message = "Country cannot exceed 100 characters"
    )
    private String country;


    @Size(
            max = 150,
            message = "Contact person cannot exceed 150 characters"
    )
    private String contactPerson;


    @Size(
            max = 100,
            message = "Tax number cannot exceed 100 characters"
    )
    private String taxNumber;


    @Size(
            max = 100,
            message = "Payment terms cannot exceed 100 characters"
    )
    private String paymentTerms;
}