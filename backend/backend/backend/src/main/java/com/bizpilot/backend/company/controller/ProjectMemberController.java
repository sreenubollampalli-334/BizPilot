package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.AddProjectMemberRequest;
import com.bizpilot.backend.company.dto.ProjectMemberResponse;
import com.bizpilot.backend.company.dto.UpdateProjectMemberRequest;
import com.bizpilot.backend.company.service.ProjectMemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/projects/{projectId}/members")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ProjectMemberController {

    private final ProjectMemberService projectMemberService;

    @Operation(
            summary = "Add employee to project",
            description = "Assigns an active employee to an active project"
    )
    @PostMapping
    public ResponseEntity<ProjectMemberResponse> addMember(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            @Valid @RequestBody AddProjectMemberRequest request,
            Authentication authentication) {

        ProjectMemberResponse response =
                projectMemberService.addMember(
                        companyId,
                        projectId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(
            summary = "Get project members",
            description = "Returns all active members assigned to the project"
    )
    @GetMapping
    public ResponseEntity<List<ProjectMemberResponse>> getMembers(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectMemberService.getMembers(
                        companyId,
                        projectId,
                        authentication.getName()
                )
        );
    }
    @PutMapping("/{memberId}")
    public ResponseEntity<ProjectMemberResponse> updateMemberRole(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            @PathVariable Long memberId,
            @Valid @RequestBody UpdateProjectMemberRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectMemberService.updateMemberRole(
                        companyId,
                        projectId,
                        memberId,
                        request,
                        authentication.getName()
                )
        );
    }
    @DeleteMapping("/{memberId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            @PathVariable Long memberId,
            Authentication authentication) {

        projectMemberService.removeMember(
                companyId,
                projectId,
                memberId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
    @PostMapping("/{memberId}/reactivate")
    public ResponseEntity<ProjectMemberResponse> reactivateMember(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            @PathVariable Long memberId,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectMemberService.reactivateMember(
                        companyId,
                        projectId,
                        memberId,
                        authentication.getName()
                )
        );
    }
}