package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateProjectRequest;
import com.bizpilot.backend.company.dto.ProjectResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Project;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.bizpilot.backend.company.dto.UpdateProjectRequest;
import java.time.LocalDate;
import com.bizpilot.backend.company.dto.UpdateProjectStatusRequest;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    @Transactional
    public ProjectResponse createProject(
            Long companyId,
            CreateProjectRequest request,
            String authenticatedEmail) {

        // 1. Find company
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        // 2. Find authenticated user
        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException(
                        "Authenticated user not found"
                )
        );

        // 3. Verify company membership
        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        currentUser
                ).orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        // 4. Membership must be active
        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        // 5. Only OWNER, ADMIN and MANAGER can create projects
        String role = membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to create projects"
            );
        }

        // 6. Validate dates
        if (request.getStartDate() != null
                && request.getEndDate() != null
                && request.getEndDate()
                .isBefore(request.getStartDate())) {

            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }

        // 7. Normalize project name
        String projectName =
                request.getName().trim();

        // 8. Prevent duplicate project names
        if (projectRepository.existsByCompanyAndName(
                company,
                projectName
        )) {

            throw new RuntimeException(
                    "Project already exists"
            );
        }

        // 9. Create project
        Project project = Project.builder()
                .name(projectName)
                .description(
                        request.getDescription()
                )
                .company(company)
                .startDate(
                        request.getStartDate()
                )
                .endDate(
                        request.getEndDate()
                )
                .status("PLANNED")
                .build();

        Project savedProject =
                projectRepository.save(project);

        return toResponse(savedProject);
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getProjects(
            Long companyId,
            String authenticatedEmail) {

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException(
                        "Authenticated user not found"
                )
        );

        // Verify company membership
        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        currentUser
                ).orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        return projectRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ProjectResponse toResponse(
            Project project) {

        return ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .companyId(
                        project.getCompany().getId()
                )
                .startDate(
                        project.getStartDate()
                )
                .endDate(
                        project.getEndDate()
                )
                .status(
                        project.getStatus()
                )
                .createdAt(
                        project.getCreatedAt()
                )
                .updatedAt(
                        project.getUpdatedAt()
                )
                .build();
    }
    @Transactional(readOnly = true)
    public ProjectResponse getProject(
            Long companyId,
            Long projectId,
            String authenticatedEmail) {

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException(
                        "Authenticated user not found"
                )
        );

        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        currentUser
                ).orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                                projectId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"
                                )
                        );

        return toResponse(project);
    }
    @Transactional
    public ProjectResponse updateProject(
            Long companyId,
            Long projectId,
            UpdateProjectRequest request,
            String authenticatedEmail) {

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException(
                        "Authenticated user not found"
                )
        );

        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        currentUser
                ).orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        // Only OWNER, ADMIN and MANAGER can update projects
        String role = membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to update projects"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                                projectId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"
                                )
                        );

        // Update project name
        if (request.getName() != null) {

            String newName =
                    request.getName().trim();

            if (newName.isEmpty()) {
                throw new RuntimeException(
                        "Project name cannot be empty"
                );
            }

            // Prevent duplicate project names
            if (!newName.equals(project.getName())
                    && projectRepository
                    .existsByCompanyAndName(
                            company,
                            newName
                    )) {

                throw new RuntimeException(
                        "Project already exists"
                );
            }

            project.setName(newName);
        }

        // Update description
        if (request.getDescription() != null) {
            project.setDescription(
                    request.getDescription().trim()
            );
        }

        // Validate dates
        LocalDate startDate =
                request.getStartDate() != null
                        ? request.getStartDate()
                        : project.getStartDate();

        LocalDate endDate =
                request.getEndDate() != null
                        ? request.getEndDate()
                        : project.getEndDate();

        if (startDate != null
                && endDate != null
                && endDate.isBefore(startDate)) {

            throw new RuntimeException(
                    "End date cannot be before start date"
            );
        }

        if (request.getStartDate() != null) {
            project.setStartDate(
                    request.getStartDate()
            );
        }

        if (request.getEndDate() != null) {
            project.setEndDate(
                    request.getEndDate()
            );
        }

        return toResponse(
                projectRepository.save(project)
        );
    }
    @Transactional
    public ProjectResponse updateProjectStatus(
            Long companyId,
            Long projectId,
            UpdateProjectStatusRequest request,
            String authenticatedEmail) {

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException(
                        "Authenticated user not found"
                )
        );

        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                                company,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        String role = membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to change project status"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                                projectId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"
                                )
                        );

        String currentStatus =
                project.getStatus();

        String newStatus =
                request.getStatus()
                        .trim()
                        .toUpperCase();

        // Validate requested status
        if (!newStatus.equals("PLANNED")
                && !newStatus.equals("ACTIVE")
                && !newStatus.equals("COMPLETED")
                && !newStatus.equals("INACTIVE")) {

            throw new RuntimeException(
                    "Invalid project status"
            );
        }

        // Same status
        if (currentStatus.equals(newStatus)) {
            throw new RuntimeException(
                    "Project is already " + newStatus
            );
        }

        // PLANNED -> ACTIVE
        if (currentStatus.equals("PLANNED")
                && newStatus.equals("ACTIVE")) {

            project.setStatus("ACTIVE");
        }

        // ACTIVE -> COMPLETED
        else if (currentStatus.equals("ACTIVE")
                && newStatus.equals("COMPLETED")) {

            project.setStatus("COMPLETED");
        }

        // PLANNED -> INACTIVE
        else if (currentStatus.equals("PLANNED")
                && newStatus.equals("INACTIVE")) {

            project.setStatus("INACTIVE");
        }

        // ACTIVE -> INACTIVE
        else if (currentStatus.equals("ACTIVE")
                && newStatus.equals("INACTIVE")) {

            project.setStatus("INACTIVE");
        }

        else {
            throw new RuntimeException(
                    "Invalid status transition from "
                            + currentStatus
                            + " to "
                            + newStatus
            );
        }

        return toResponse(
                projectRepository.save(project)
        );
    }
    @Transactional
    public ProjectResponse deactivateProject(
            Long companyId,
            Long projectId,
            String authenticatedEmail) {

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException("Authenticated user not found")
        );

        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        currentUser
                ).orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        String role = membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to deactivate projects"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                                projectId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"
                                )
                        );

        if ("INACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Project is already inactive"
            );
        }

        if ("COMPLETED".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Completed project cannot be deactivated"
            );
        }

        project.setStatus("INACTIVE");

        return toResponse(
                projectRepository.save(project)
        );
    }
    @Transactional
    public ProjectResponse reactivateProject(
            Long companyId,
            Long projectId,
            String authenticatedEmail) {

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException(
                        "Authenticated user not found"
                )
        );

        CompanyMembership membership =
                membershipRepository.findByCompanyAndUser(
                                company,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(membership.getStatus())) {
            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        String role = membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to reactivate projects"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                                projectId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Project not found"
                                )
                        );

        if ("ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Project is already active"
            );
        }

        if ("COMPLETED".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Completed project cannot be reactivated"
            );
        }

        if (!"INACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Only inactive projects can be reactivated"
            );
        }

        project.setStatus("ACTIVE");

        return toResponse(
                projectRepository.save(project)
        );
    }
}