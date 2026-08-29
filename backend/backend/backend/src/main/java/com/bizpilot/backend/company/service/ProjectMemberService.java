package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.AddProjectMemberRequest;
import com.bizpilot.backend.company.dto.ProjectMemberResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Employee;
import com.bizpilot.backend.company.entity.Project;
import com.bizpilot.backend.company.entity.ProjectMember;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.EmployeeRepository;
import com.bizpilot.backend.company.repository.ProjectMemberRepository;
import com.bizpilot.backend.company.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.bizpilot.backend.company.dto.UpdateProjectMemberRequest;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectMemberService {

    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    @Transactional
    public ProjectMemberResponse addMember(
            Long companyId,
            Long projectId,
            AddProjectMemberRequest request,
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

        // 5. Only OWNER, ADMIN and MANAGER can assign members
        String companyRole = membership.getRole().getName();

        if (!companyRole.equals("OWNER")
                && !companyRole.equals("ADMIN")
                && !companyRole.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to add project members"
            );
        }

        // 6. Find project belonging to this company
        Project project =
                projectRepository.findByIdAndCompany(
                        projectId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project not found in this company"
                        )
                );

        // 7. Project must be active
        if (!"ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Only active projects can have members"
            );
        }

        // 8. Find employee belonging to this company
        Employee employee =
                employeeRepository
                        .findByIdAndCompany(
                                request.getEmployeeId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Employee not found in this company"
                                )
                        );

        // 9. Employee must be active
        if (!"ACTIVE".equals(employee.getStatus())) {
            throw new RuntimeException(
                    "Only active employees can be added to a project"
            );
        }

        // 10. Prevent duplicate active membership
        if (projectMemberRepository
                .existsByProjectAndEmployeeAndStatus(
                        project,
                        employee,
                        "ACTIVE"
                )) {

            throw new RuntimeException(
                    "Employee is already an active member of this project"
            );
        }

        // 11. Determine project role
        String projectRole = request.getRole();

        if (projectRole == null
                || projectRole.trim().isEmpty()) {

            projectRole = "MEMBER";

        } else {

            projectRole = projectRole
                    .trim()
                    .toUpperCase();
        }

        // 12. Create membership
        ProjectMember projectMember =
                ProjectMember.builder()
                        .project(project)
                        .employee(employee)
                        .role(projectRole)
                        .status("ACTIVE")
                        .build();

        ProjectMember savedMember =
                projectMemberRepository.save(
                        projectMember
                );

        return toResponse(savedMember);
    }

    @Transactional(readOnly = true)
    public List<ProjectMemberResponse> getMembers(
            Long companyId,
            Long projectId,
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

        // 3. Verify membership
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

        // 4. Find project
        Project project =
                projectRepository.findByIdAndCompany(
                        projectId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project not found in this company"
                        )
                );

        // 5. Return active project members
        return projectMemberRepository
                .findByProjectAndStatus(
                        project,
                        "ACTIVE"
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ProjectMemberResponse toResponse(
            ProjectMember member) {

        Employee employee = member.getEmployee();

        User user = employee.getUser();

        return ProjectMemberResponse.builder()
                .id(member.getId())
                .projectId(
                        member.getProject().getId()
                )
                .employeeId(
                        employee.getId()
                )
                .employeeCode(
                        employee.getEmployeeCode()
                )
                .employeeName(
                        user.getName()
                )
                .employeeEmail(
                        user.getEmail()
                )
                .role(
                        member.getRole()
                )
                .status(
                        member.getStatus()
                )
                .joinedAt(
                        member.getJoinedAt()
                )
                .removedAt(
                        member.getRemovedAt()
                )
                .build();
    }
    @Transactional
    public ProjectMemberResponse updateMemberRole(
            Long companyId,
            Long projectId,
            Long memberId,
            UpdateProjectMemberRequest request,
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

        // 5. Only OWNER, ADMIN and MANAGER can update roles
        String companyRole = membership.getRole().getName();

        if (!companyRole.equals("OWNER")
                && !companyRole.equals("ADMIN")
                && !companyRole.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to update project member roles"
            );
        }

        // 6. Find project belonging to company
        Project project =
                projectRepository.findByIdAndCompany(
                        projectId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project not found in this company"
                        )
                );

        // 7. Project must be active
        if (!"ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Only active projects can be modified"
            );
        }

        // 8. Find membership belonging to this project
        ProjectMember projectMember =
                projectMemberRepository.findByIdAndProject(
                        memberId,
                        project
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project member not found"
                        )
                );

        // 9. Member must be active
        if (!"ACTIVE".equals(projectMember.getStatus())) {
            throw new RuntimeException(
                    "Cannot update an inactive project member"
            );
        }

        // 10. Validate role
        String newRole = request.getRole()
                .trim()
                .toUpperCase();

        if (newRole.isEmpty()) {
            throw new RuntimeException(
                    "Project role cannot be empty"
            );
        }

        // 11. Update role
        projectMember.setRole(newRole);

        // 12. Save
        ProjectMember updatedMember =
                projectMemberRepository.save(projectMember);

        return toResponse(updatedMember);
    }
    @Transactional
    public void removeMember(
            Long companyId,
            Long projectId,
            Long memberId,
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

        String companyRole = membership.getRole().getName();

        if (!companyRole.equals("OWNER")
                && !companyRole.equals("ADMIN")
                && !companyRole.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to remove project members"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                        projectId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project not found in this company"
                        )
                );

        if (!"ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Only active projects can be modified"
            );
        }

        ProjectMember projectMember =
                projectMemberRepository.findByIdAndProject(
                        memberId,
                        project
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project member not found"
                        )
                );

        if (!"ACTIVE".equals(projectMember.getStatus())) {
            throw new RuntimeException(
                    "Project member is already inactive"
            );
        }

        projectMember.setStatus("INACTIVE");
        projectMember.setRemovedAt(
                java.time.LocalDateTime.now()
        );

        projectMemberRepository.save(projectMember);
    }
    @Transactional
    public ProjectMemberResponse reactivateMember(
            Long companyId,
            Long projectId,
            Long memberId,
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

        String companyRole = membership.getRole().getName();

        if (!companyRole.equals("OWNER")
                && !companyRole.equals("ADMIN")
                && !companyRole.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to reactivate project members"
            );
        }

        Project project =
                projectRepository.findByIdAndCompany(
                        projectId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project not found in this company"
                        )
                );

        if (!"ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException(
                    "Only active projects can have members"
            );
        }

        ProjectMember projectMember =
                projectMemberRepository.findByIdAndProject(
                        memberId,
                        project
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Project member not found"
                        )
                );

        if ("ACTIVE".equals(projectMember.getStatus())) {
            throw new RuntimeException(
                    "Project member is already active"
            );
        }

        Employee employee =
                projectMember.getEmployee();

        if (!"ACTIVE".equals(employee.getStatus())) {
            throw new RuntimeException(
                    "Employee is inactive and cannot be added to the project"
            );
        }

        projectMember.setStatus("ACTIVE");
        projectMember.setRemovedAt(null);

        ProjectMember savedMember =
                projectMemberRepository.save(projectMember);

        return toResponse(savedMember);
    }
}