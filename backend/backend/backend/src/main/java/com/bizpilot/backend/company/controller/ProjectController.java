package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.CreateProjectRequest;
import com.bizpilot.backend.company.dto.ProjectResponse;
import com.bizpilot.backend.company.dto.UpdateProjectRequest;
import com.bizpilot.backend.company.dto.UpdateProjectStatusRequest;
import com.bizpilot.backend.company.service.ProjectService;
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
@RequestMapping("/api/companies/{companyId}/projects")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ProjectController {

    private final ProjectService projectService;

    @Operation(
            summary = "Create project",
            description = "Creates a project for the company"
    )
    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @PathVariable Long companyId,
            @Valid @RequestBody CreateProjectRequest request,
            Authentication authentication) {

        ProjectResponse response =
                projectService.createProject(
                        companyId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @Operation(
            summary = "Get company projects",
            description = "Returns all projects belonging to the company"
    )
    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getProjects(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectService.getProjects(
                        companyId,
                        authentication.getName()
                )
        );
    }
    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> getProject(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectService.getProject(
                        companyId,
                        projectId,
                        authentication.getName()
                )
        );
    }
    @PutMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            @Valid @RequestBody UpdateProjectRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectService.updateProject(
                        companyId,
                        projectId,
                        request,
                        authentication.getName()
                )
        );
    }
    @PatchMapping("/{projectId}/status")
    public ResponseEntity<ProjectResponse> updateProjectStatus(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            @Valid @RequestBody UpdateProjectStatusRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectService.updateProjectStatus(
                        companyId,
                        projectId,
                        request,
                        authentication.getName()
                )
        );
    }
    @DeleteMapping("/{projectId}")
    public ResponseEntity<Void> deactivateProject(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            Authentication authentication) {

        projectService.deactivateProject(
                companyId,
                projectId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
    @PostMapping("/{projectId}/reactivate")
    public ResponseEntity<ProjectResponse> reactivateProject(
            @PathVariable Long companyId,
            @PathVariable Long projectId,
            Authentication authentication) {

        return ResponseEntity.ok(
                projectService.reactivateProject(
                        companyId,
                        projectId,
                        authentication.getName()
                )
        );
    }
}