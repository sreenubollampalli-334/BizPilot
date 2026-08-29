package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MemberResponse {

    private Long membershipId;

    private Long userId;

    private String name;

    private String email;

    private String phone;

    private String role;

    private String status;
}