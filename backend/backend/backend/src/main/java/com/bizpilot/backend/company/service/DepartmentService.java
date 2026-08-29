package com.bizpilot.backend.company.service;
import com.bizpilot.backend.company.dto.UpdateDepartmentRequest;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateDepartmentRequest;
import com.bizpilot.backend.company.dto.DepartmentResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Department;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.DepartmentRepository;
import com.bizpilot.backend.company.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public DepartmentResponse createDepartment(
            Long companyId,
            CreateDepartmentRequest request,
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
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        // 4. Membership must be active
        if (!"ACTIVE".equals(
                membership.getStatus())) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        // 5. Only OWNER and ADMIN can create departments
        String role = membership
                .getRole()
                .getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")) {

            throw new RuntimeException(
                    "You do not have permission to create departments"
            );
        }

        // 6. Normalize department name
        String departmentName =
                request.getName()
                        .trim();

        // 7. Prevent duplicate department
        if (departmentRepository
                .existsByCompanyAndName(
                        company,
                        departmentName
                )) {

            throw new RuntimeException(
                    "Department already exists"
            );
        }

        // 8. Create department
        Department department =
                Department.builder()
                        .name(departmentName)
                        .description(
                                request.getDescription()
                        )
                        .company(company)
                        .status("ACTIVE")
                        .build();

        Department savedDepartment =
                departmentRepository.save(
                        department
                );

        return toResponse(savedDepartment);
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getDepartments(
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

        // Verify membership
        CompanyMembership membership =
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(
                membership.getStatus())) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        return departmentRepository
                .findByCompanyAndStatus(
                        company,
                        "ACTIVE"
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private DepartmentResponse toResponse(
            Department department) {

        return DepartmentResponse.builder()
                .id(department.getId())
                .name(department.getName())
                .description(department.getDescription())
                .companyId(
                        department.getCompany().getId()
                )
                .status(department.getStatus())
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }
    @Transactional
    public DepartmentResponse updateDepartment(
            Long companyId,
            Long departmentId,
            UpdateDepartmentRequest request,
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

        String role = membership.getRole().getName();

        if (!role.equals("OWNER") && !role.equals("ADMIN")) {
            throw new RuntimeException(
                    "You do not have permission to update departments"
            );
        }

        Department department =
                departmentRepository.findByIdAndCompany(
                        departmentId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Department not found"
                        )
                );

        // Check duplicate name if name is being changed
        if (request.getName() != null) {

            String newName = request.getName().trim();

            if (!newName.equals(department.getName())
                    && departmentRepository
                    .existsByCompanyAndName(
                            company,
                            newName
                    )) {

                throw new RuntimeException(
                        "Department already exists"
                );
            }

            department.setName(newName);
        }

        if (request.getDescription() != null) {
            department.setDescription(
                    request.getDescription().trim()
            );
        }

        return toResponse(
                departmentRepository.save(department)
        );
    }
    @Transactional
    public void deleteDepartment(
            Long companyId,
            Long departmentId,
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

        String role = membership.getRole().getName();

        if (!role.equals("OWNER") && !role.equals("ADMIN")) {
            throw new RuntimeException(
                    "You do not have permission to deactivate departments"
            );
        }

        Department department =
                departmentRepository.findByIdAndCompany(
                        departmentId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Department not found"
                        )
                );

        if (!"ACTIVE".equals(department.getStatus())) {
            throw new RuntimeException(
                    "Department is already inactive"
            );
        }

        // Check active employees
        long activeEmployeeCount =
                employeeRepository
                        .countByCompanyAndDepartmentAndStatus(
                                company,
                                department,
                                "ACTIVE"
                        );

        if (activeEmployeeCount > 0) {
            throw new RuntimeException(
                    "Cannot deactivate department because it has active employees"
            );
        }

        department.setStatus("INACTIVE");

        departmentRepository.save(department);
    }
    @Transactional
    public DepartmentResponse reactivateDepartment(
            Long companyId,
            Long departmentId,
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

        String role = membership.getRole().getName();

        if (!role.equals("OWNER") && !role.equals("ADMIN")) {
            throw new RuntimeException(
                    "You do not have permission to reactivate departments"
            );
        }

        Department department =
                departmentRepository.findByIdAndCompany(
                        departmentId,
                        company
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Department not found"
                        )
                );

        if ("ACTIVE".equals(department.getStatus())) {
            throw new RuntimeException(
                    "Department is already active"
            );
        }

        department.setStatus("ACTIVE");

        return toResponse(
                departmentRepository.save(department)
        );
    }
}