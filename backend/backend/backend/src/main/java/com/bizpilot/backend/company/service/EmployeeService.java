package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateEmployeeRequest;
import com.bizpilot.backend.company.dto.EmployeeResponse;
import com.bizpilot.backend.company.dto.UpdateEmployeeRequest;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Employee;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.DepartmentRepository;
import com.bizpilot.backend.company.repository.EmployeeRepository;
import com.bizpilot.backend.company.entity.Department;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    @Transactional
    public EmployeeResponse createEmployee(
            Long companyId,
            CreateEmployeeRequest request,
            String authenticatedEmail) {

        // 1. Find company
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException("Company not found")
                );

        // 2. Find currently authenticated user
        User currentUser = userRepository.findByEmail(
                authenticatedEmail
        ).orElseThrow(() ->
                new RuntimeException("Authenticated user not found")
        );

        // 3. Verify current user belongs to company
        CompanyMembership currentMembership =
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

        // 4. Only OWNER and ADMIN can create employees
        String currentRole =
                currentMembership.getRole().getName();

        if (!currentRole.equals("OWNER")
                && !currentRole.equals("ADMIN")) {

            throw new RuntimeException(
                    "You do not have permission to create employees"
            );
        }

        // 5. Make sure target user exists
        User employeeUser =
                userRepository.findByEmail(
                        request.getEmail()
                                .toLowerCase()
                                .trim()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "User with this email does not exist"
                        )
                );

        // 6. Verify target user has ACTIVE membership
        CompanyMembership employeeMembership =
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                employeeUser
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User is not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(
                employeeMembership.getStatus())) {

            throw new RuntimeException(
                    "User's company membership is not active"
            );
        }

        // 7. Prevent duplicate employee
        if (employeeRepository.existsByCompanyAndUser(
                company,
                employeeUser
        )) {

            throw new RuntimeException(
                    "User is already an employee"
            );
        }

        // 8. Prevent duplicate employee code
        if (employeeRepository
                .existsByCompanyAndEmployeeCode(
                        company,
                        request.getEmployeeCode()
                                .trim()
                )) {

            throw new RuntimeException(
                    "Employee code already exists"
            );
        }

        // 9. Find reporting manager if provided
        Employee reportingManager = null;

        if (request.getReportingManagerId() != null) {

            reportingManager =
                    employeeRepository.findById(
                            request.getReportingManagerId()
                    ).orElseThrow(() ->
                            new RuntimeException(
                                    "Reporting manager not found"
                            )
                    );

            // Manager must belong to same company
            if (!reportingManager.getCompany()
                    .getId()
                    .equals(company.getId())) {

                throw new RuntimeException(
                        "Reporting manager belongs to another company"
                );
            }

            // Manager must be active
            if (!"ACTIVE".equals(
                    reportingManager.getStatus())) {

                throw new RuntimeException(
                        "Reporting manager is not active"
                );
            }
        }
        Department department = null;

        if (request.getDepartmentId() != null) {

            department =
                    departmentRepository
                            .findByIdAndCompany(
                                    request.getDepartmentId(),
                                    company
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Department not found in this company"
                                    )
                            );

            if (!"ACTIVE".equals(
                    department.getStatus())) {

                throw new RuntimeException(
                        "Department is inactive"
                );
            }
        }
        // 10. Create employee
        Employee employee = Employee.builder()
                .employeeCode(
                        request.getEmployeeCode()
                                .trim()
                )
                .user(employeeUser)
                .company(company)
                .department(department)
                .designation(request.getDesignation())
                .joiningDate(request.getJoiningDate())
                .salary(request.getSalary())
                .reportingManager(reportingManager)
                .status("ACTIVE")
                .build();

        Employee savedEmployee =
                employeeRepository.save(employee);

        // 11. Return response
        return toResponse(savedEmployee);
    }

    private EmployeeResponse toResponse(
            Employee employee) {

        User user = employee.getUser();

        return EmployeeResponse.builder()
                .id(employee.getId())
                .employeeCode(employee.getEmployeeCode())
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .companyId(
                        employee.getCompany().getId()
                )
                .departmentId(
                        employee.getDepartment() != null
                                ? employee.getDepartment().getId()
                                : null
                )
                .departmentName(
                        employee.getDepartment() != null
                                ? employee.getDepartment().getName()
                                : null
                )
                .designation(employee.getDesignation())
                .joiningDate(employee.getJoiningDate())
                .salary(employee.getSalary())
                .reportingManagerId(
                        employee.getReportingManager() != null
                                ? employee.getReportingManager().getId()
                                : null
                )
                .status(employee.getStatus())
                .createdAt(employee.getCreatedAt())
                .updatedAt(employee.getUpdatedAt())
                .build();
    }
    @Transactional(readOnly = true)
    public java.util.List<EmployeeResponse> getEmployees(
            Long companyId,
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

        // Verify user belongs to this company
        membershipRepository
                .findByCompanyAndUser(company, currentUser)
                .orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        return employeeRepository
                .findByCompanyAndStatus(company, "ACTIVE")
                .stream()
                .map(this::toResponse)
                .toList();
    }
    @Transactional(readOnly = true)
    public EmployeeResponse getEmployee(
            Long companyId,
            Long employeeId,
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

        // Verify current user belongs to this company
        membershipRepository
                .findByCompanyAndUser(company, currentUser)
                .orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        Employee employee =
                employeeRepository
                        .findById(employeeId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        // IMPORTANT:
        // Employee must belong to requested company
        if (!employee.getCompany()
                .getId()
                .equals(company.getId())) {

            throw new RuntimeException(
                    "Employee does not belong to this company"
            );
        }

        return toResponse(employee);
    }

    @Transactional
    public EmployeeResponse updateEmployee(
            Long companyId,
            Long employeeId,
            UpdateEmployeeRequest request,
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

        CompanyMembership currentMembership =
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

        String role = currentMembership
                .getRole()
                .getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")) {

            throw new RuntimeException(
                    "You do not have permission to update employees"
            );
        }

        Employee employee =
                employeeRepository.findById(employeeId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        if (!employee.getCompany()
                .getId()
                .equals(company.getId())) {

            throw new RuntimeException(
                    "Employee does not belong to this company"
            );
        }

        if (request.getDepartmentId() != null) {

            Department department =
                    departmentRepository
                            .findByIdAndCompany(
                                    request.getDepartmentId(),
                                    company
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Department not found in this company"
                                    )
                            );

            if (!"ACTIVE".equals(
                    department.getStatus())) {

                throw new RuntimeException(
                        "Department is inactive"
                );
            }

            employee.setDepartment(department);
        }

        if (request.getDesignation() != null) {
            employee.setDesignation(
                    request.getDesignation()
            );
        }

        if (request.getJoiningDate() != null) {
            employee.setJoiningDate(
                    request.getJoiningDate()
            );
        }

        if (request.getSalary() != null) {
            employee.setSalary(
                    request.getSalary()
            );
        }

        if (request.getStatus() != null) {

            String status =
                    request.getStatus().toUpperCase();

            if (!status.equals("ACTIVE")
                    && !status.equals("INACTIVE")) {

                throw new RuntimeException(
                        "Invalid employee status"
                );
            }

            employee.setStatus(status);
        }

        if (request.getReportingManagerId() != null) {

            Employee manager =
                    employeeRepository.findById(
                            request.getReportingManagerId()
                    ).orElseThrow(() ->
                            new RuntimeException(
                                    "Reporting manager not found"
                            )
                    );

            if (!manager.getCompany()
                    .getId()
                    .equals(company.getId())) {

                throw new RuntimeException(
                        "Reporting manager belongs to another company"
                );
            }

            if (!"ACTIVE".equals(
                    manager.getStatus())) {

                throw new RuntimeException(
                        "Reporting manager is not active"
                );
            }

            employee.setReportingManager(manager);
        }

        return toResponse(
                employeeRepository.save(employee)
        );
    }

    @Transactional
    public void deleteEmployee(
            Long companyId,
            Long employeeId,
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

        CompanyMembership currentMembership =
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

        String role = currentMembership
                .getRole()
                .getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")) {

            throw new RuntimeException(
                    "You do not have permission to deactivate employees"
            );
        }

        Employee employee =
                employeeRepository.findById(employeeId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        // Prevent accessing another company's employee
        if (!employee.getCompany()
                .getId()
                .equals(company.getId())) {

            throw new RuntimeException(
                    "Employee does not belong to this company"
            );
        }

        if (!"ACTIVE".equals(employee.getStatus())) {

            throw new RuntimeException(
                    "Employee is already inactive"
            );
        }

        employee.setStatus("INACTIVE");

        employeeRepository.save(employee);
    }
    @Transactional
    public EmployeeResponse reactivateEmployee(
            Long companyId,
            Long employeeId,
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

        CompanyMembership currentMembership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        currentUser
                ).orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );

        String role = currentMembership.getRole().getName();

        if (!role.equals("OWNER") && !role.equals("ADMIN")) {
            throw new RuntimeException(
                    "You do not have permission to reactivate employees"
            );
        }

        Employee employee =
                employeeRepository.findById(employeeId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Employee not found"
                                )
                        );

        if (!employee.getCompany()
                .getId()
                .equals(company.getId())) {

            throw new RuntimeException(
                    "Employee does not belong to this company"
            );
        }

        if ("ACTIVE".equals(employee.getStatus())) {
            throw new RuntimeException(
                    "Employee is already active"
            );
        }

        // Employee's company membership must also be active
        CompanyMembership employeeMembership =
                membershipRepository.findByCompanyAndUser(
                        company,
                        employee.getUser()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Employee is not a member of this company"
                        )
                );

        if (!"ACTIVE".equals(employeeMembership.getStatus())) {
            throw new RuntimeException(
                    "Employee's company membership is inactive"
            );
        }

        employee.setStatus("ACTIVE");

        return toResponse(
                employeeRepository.save(employee)
        );
    }
}