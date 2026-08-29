package com.bizpilot.backend.company.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class TeamMemberResponse {

    private Long membershipId;

    private Long userId;

    private String name;

    private String email;

    private String phone;

    private String role;

    private String status;

    private LocalDateTime joinedAt;
}