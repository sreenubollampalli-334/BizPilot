package com.bizpilot.backend.Authentication.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserResponse {

    private Long id;

    private String name;

    private String email;

    private String phone;

    private String status;

    private Long companyId;

    private String companyName;

    private String role;
}