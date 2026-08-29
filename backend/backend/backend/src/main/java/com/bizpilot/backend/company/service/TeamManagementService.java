package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.Role;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.RoleRepository;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.AddTeamMemberRequest;
import com.bizpilot.backend.company.dto.TeamMemberResponse;
import com.bizpilot.backend.company.dto.UpdateTeamMemberRequest;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TeamManagementService {

    private final CompanyRepository companyRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final UserRepository userRepository;

    private final RoleRepository roleRepository;

    private final PasswordEncoder passwordEncoder;


    // ==========================================
    // GET TEAM
    // ==========================================

    @Transactional(readOnly = true)
    public List<TeamMemberResponse> getTeam(
            Long companyId,
            String ownerEmail
    ) {

        Company company =
                getCompany(companyId);

        User owner =
                getUser(ownerEmail);

        verifyOwner(
                company,
                owner
        );

        return membershipRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // ==========================================
    // ADD TEAM MEMBER
    // ==========================================

    @Transactional
    public TeamMemberResponse addTeamMember(
            Long companyId,
            AddTeamMemberRequest request,
            String ownerEmail
    ) {

        Company company =
                getCompany(companyId);

        User owner =
                getUser(ownerEmail);

        verifyOwner(
                company,
                owner
        );


        String email =
                request.getEmail()
                        .toLowerCase()
                        .trim();


        // ======================================
        // VALIDATE ROLE
        // ======================================

        String roleName =
                request.getRole()
                        .trim()
                        .toUpperCase();


        validateRole(
                roleName
        );


        // ======================================
        // CHECK EXISTING USER
        // ======================================

        User user =
                userRepository
                        .findByEmail(email)
                        .orElse(null);


        if (user != null) {

            /*
             * User already exists.
             *
             * They can be added to this company
             * if they are not already a member.
             */

            if (membershipRepository
                    .existsByCompanyAndUser(
                            company,
                            user
                    )) {

                throw new RuntimeException(
                        "User is already a member of this company"
                );
            }

        } else {

            // ==================================
            // CREATE USER
            // ==================================

            user = User.builder()
                    .name(
                            request.getName()
                                    .trim()
                    )
                    .email(email)
                    .password(
                            passwordEncoder.encode(
                                    request.getPassword()
                            )
                    )
                    .phone(request.getPhone())
                    .status("ACTIVE")
                    .company(company)
                    .build();

            user =
                    userRepository.save(user);
        }


        // ======================================
        // FIND ROLE
        // ======================================

        Role role =
                roleRepository
                        .findByName(roleName)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Role not found: "
                                                + roleName
                                )
                        );


        // ======================================
        // CREATE MEMBERSHIP
        // ======================================

        CompanyMembership membership =
                CompanyMembership.builder()
                        .company(company)
                        .user(user)
                        .role(role)
                        .status("ACTIVE")
                        .build();


        membership =
                membershipRepository.save(
                        membership
                );


        return toResponse(
                membership
        );
    }


    // ==========================================
    // CHANGE ROLE
    // ==========================================

    @Transactional
    public TeamMemberResponse updateRole(
            Long companyId,
            Long memberId,
            UpdateTeamMemberRequest request,
            String ownerEmail
    ) {

        Company company =
                getCompany(companyId);

        User owner =
                getUser(ownerEmail);

        verifyOwner(
                company,
                owner
        );


        CompanyMembership membership =
                getMembership(
                        company,
                        memberId
                );


        String newRoleName =
                request.getRole()
                        .trim()
                        .toUpperCase();


        validateRole(
                newRoleName
        );


        String currentRole =
                membership
                        .getRole()
                        .getName();


        // ======================================
        // PROTECT LAST OWNER
        // ======================================

        if (
                "OWNER".equals(currentRole)
                        &&
                        !"OWNER".equals(newRoleName)
                        &&
                        "ACTIVE".equals(
                                membership.getStatus()
                        )
        ) {

            long ownerCount =
                    membershipRepository
                            .countByCompanyAndRole_NameAndStatus(
                                    company,
                                    "OWNER",
                                    "ACTIVE"
                            );

            if (ownerCount <= 1) {

                throw new RuntimeException(
                        "Cannot change the role of the last active owner"
                );
            }
        }


        Role role =
                roleRepository
                        .findByName(newRoleName)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Role not found: "
                                                + newRoleName
                                )
                        );


        membership.setRole(role);


        return toResponse(
                membershipRepository.save(
                        membership
                )
        );
    }


    // ==========================================
    // CHANGE STATUS
    // ==========================================

    @Transactional
    public TeamMemberResponse updateStatus(
            Long companyId,
            Long memberId,
            String status,
            String ownerEmail
    ) {

        Company company =
                getCompany(companyId);

        User owner =
                getUser(ownerEmail);

        verifyOwner(
                company,
                owner
        );


        CompanyMembership membership =
                getMembership(
                        company,
                        memberId
                );


        String newStatus =
                status
                        .trim()
                        .toUpperCase();


        if (
                !"ACTIVE".equals(newStatus)
                        &&
                        !"INACTIVE".equals(newStatus)
        ) {

            throw new RuntimeException(
                    "Status must be ACTIVE or INACTIVE"
            );
        }


        String currentRole =
                membership
                        .getRole()
                        .getName();


        // ======================================
        // PROTECT LAST OWNER
        // ======================================

        if (
                "INACTIVE".equals(newStatus)
                        &&
                        "ACTIVE".equals(
                                membership.getStatus()
                        )
                        &&
                        "OWNER".equals(currentRole)
        ) {

            long ownerCount =
                    membershipRepository
                            .countByCompanyAndRole_NameAndStatus(
                                    company,
                                    "OWNER",
                                    "ACTIVE"
                            );

            if (ownerCount <= 1) {

                throw new RuntimeException(
                        "Cannot deactivate the last active owner"
                );
            }
        }


        membership.setStatus(
                newStatus
        );


        return toResponse(
                membershipRepository.save(
                        membership
                )
        );
    }


    // ==========================================
    // REMOVE MEMBER
    // ==========================================

    @Transactional
    public void removeTeamMember(
            Long companyId,
            Long memberId,
            String ownerEmail
    ) {

        Company company =
                getCompany(companyId);

        User owner =
                getUser(ownerEmail);

        verifyOwner(
                company,
                owner
        );


        CompanyMembership membership =
                getMembership(
                        company,
                        memberId
                );


        String role =
                membership
                        .getRole()
                        .getName();


        // ======================================
        // PROTECT LAST OWNER
        // ======================================

        if ("OWNER".equals(role)) {

            long ownerCount =
                    membershipRepository
                            .countByCompanyAndRole_NameAndStatus(
                                    company,
                                    "OWNER",
                                    "ACTIVE"
                            );

            if (
                    "ACTIVE".equals(
                            membership.getStatus()
                    )
                            &&
                            ownerCount <= 1
            ) {

                throw new RuntimeException(
                        "Cannot remove the last active owner"
                );
            }
        }


        membershipRepository.delete(
                membership
        );
    }


    // ==========================================
    // GET COMPANY
    // ==========================================

    private Company getCompany(
            Long companyId
    ) {

        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }


    // ==========================================
    // GET USER
    // ==========================================

    private User getUser(
            String email
    ) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Authenticated user not found"
                        )
                );
    }


    // ==========================================
    // VERIFY OWNER
    // ==========================================

    private void verifyOwner(
            Company company,
            User user
    ) {

        boolean isOwner =
                membershipRepository
                        .existsByCompanyAndUserAndRole_NameAndStatus(
                                company,
                                user,
                                "OWNER",
                                "ACTIVE"
                        );


        if (!isOwner) {

            throw new RuntimeException(
                    "Only an active company owner can manage the team"
            );
        }
    }


    // ==========================================
    // GET MEMBERSHIP
    // ==========================================

    private CompanyMembership getMembership(
            Company company,
            Long memberId
    ) {

        return membershipRepository
                .findByIdAndCompany(
                        memberId,
                        company
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Team member not found"
                        )
                );
    }


    // ==========================================
    // VALIDATE ROLE
    // ==========================================

    private void validateRole(
            String role
    ) {

        if (
                !"OWNER".equals(role)
                        &&
                        !"MANAGER".equals(role)
                        &&
                        !"EMPLOYEE".equals(role)
        ) {

            throw new RuntimeException(
                    "Invalid role. Allowed roles: OWNER, MANAGER, EMPLOYEE"
            );
        }
    }


    // ==========================================
    // RESPONSE
    // ==========================================

    private TeamMemberResponse toResponse(
            CompanyMembership membership
    ) {

        User user =
                membership.getUser();


        return TeamMemberResponse.builder()

                .membershipId(
                        membership.getId()
                )

                .userId(
                        user.getId()
                )

                .name(
                        user.getName()
                )

                .email(
                        user.getEmail()
                )

                .phone(
                        user.getPhone()
                )

                .role(
                        membership
                                .getRole()
                                .getName()
                )

                .status(
                        membership.getStatus()
                )

                .joinedAt(
                        membership.getJoinedAt()
                )

                .build();
    }
}