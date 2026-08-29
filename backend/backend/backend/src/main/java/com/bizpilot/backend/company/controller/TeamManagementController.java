package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.AddTeamMemberRequest;
import com.bizpilot.backend.company.dto.TeamMemberResponse;
import com.bizpilot.backend.company.dto.UpdateTeamMemberRequest;
import com.bizpilot.backend.company.service.TeamManagementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/team")
@RequiredArgsConstructor
@PreAuthorize("hasRole('OWNER')")
public class TeamManagementController {

    private final TeamManagementService teamManagementService;


    // ==========================================
    // GET TEAM
    // ==========================================

    @GetMapping
    public ResponseEntity<List<TeamMemberResponse>> getTeam(
            @PathVariable Long companyId,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                teamManagementService.getTeam(
                        companyId,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // ADD MEMBER
    // ==========================================

    @PostMapping
    public ResponseEntity<TeamMemberResponse> addTeamMember(
            @PathVariable Long companyId,

            @Valid
            @RequestBody
            AddTeamMemberRequest request,

            Authentication authentication
    ) {

        TeamMemberResponse response =
                teamManagementService.addTeamMember(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // ==========================================
    // UPDATE ROLE
    // ==========================================

    @PutMapping("/{memberId}/role")
    public ResponseEntity<TeamMemberResponse> updateRole(
            @PathVariable Long companyId,
            @PathVariable Long memberId,

            @Valid
            @RequestBody
            UpdateTeamMemberRequest request,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                teamManagementService.updateRole(
                        companyId,
                        memberId,
                        request,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // UPDATE STATUS
    // ==========================================

    @PutMapping("/{memberId}/status")
    public ResponseEntity<TeamMemberResponse> updateStatus(
            @PathVariable Long companyId,
            @PathVariable Long memberId,

            @RequestParam String status,

            Authentication authentication
    ) {

        return ResponseEntity.ok(
                teamManagementService.updateStatus(
                        companyId,
                        memberId,
                        status,
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // REMOVE MEMBER
    // ==========================================

    @DeleteMapping("/{memberId}")
    public ResponseEntity<Void> removeTeamMember(
            @PathVariable Long companyId,
            @PathVariable Long memberId,
            Authentication authentication
    ) {

        teamManagementService.removeTeamMember(
                companyId,
                memberId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
}