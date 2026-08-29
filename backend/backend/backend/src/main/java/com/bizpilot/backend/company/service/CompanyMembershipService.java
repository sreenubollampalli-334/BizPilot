package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.Role;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.RoleRepository;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.AddMemberRequest;
import com.bizpilot.backend.company.dto.MemberResponse;
import com.bizpilot.backend.company.dto.UpdateMemberRoleRequest;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CompanyMembershipService {

    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    @Transactional(readOnly = true)
    public List<MemberResponse> getMembers(
            Long companyId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        User currentUser = getUser(authenticatedEmail);

        verifyMembership(company, currentUser);

        return membershipRepository
                .findByCompanyAndStatus(company, "ACTIVE")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public MemberResponse addMember(
            Long companyId,
            AddMemberRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        User currentUser = getUser(authenticatedEmail);

        CompanyMembership currentMembership =
                verifyMembership(company, currentUser);

        ensureAdminOrOwner(currentMembership);

        User user = userRepository
                .findByEmail(request.getEmail()
                        .toLowerCase()
                        .trim())
                .orElseThrow(() ->
                        new RuntimeException(
                                "User with this email does not exist"
                        )
                );

        if (membershipRepository.existsByCompanyAndUser(
                company,
                user)) {

            throw new RuntimeException(
                    "User is already a member of this company"
            );
        }

        Role role = roleRepository
                .findByName(request.getRole().toUpperCase())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid role"
                        )
                );

        CompanyMembership membership =
                CompanyMembership.builder()
                        .company(company)
                        .user(user)
                        .role(role)
                        .status("ACTIVE")
                        .build();

        return toResponse(
                membershipRepository.save(membership)
        );
    }

    @Transactional
    public MemberResponse updateRole(
            Long companyId,
            Long membershipId,
            UpdateMemberRoleRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        User currentUser = getUser(authenticatedEmail);

        CompanyMembership currentMembership =
                verifyMembership(company, currentUser);

        ensureAdminOrOwner(currentMembership);

        CompanyMembership membership =
                membershipRepository
                        .findByIdAndCompany(
                                membershipId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Membership not found"
                                )
                        );

        Role role = roleRepository
                .findByName(request.getRole().toUpperCase())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Invalid role"
                        )
                );

        membership.setRole(role);

        return toResponse(
                membershipRepository.save(membership)
        );
    }

    @Transactional
    public void removeMember(
            Long companyId,
            Long membershipId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        User currentUser = getUser(authenticatedEmail);

        CompanyMembership currentMembership =
                verifyMembership(company, currentUser);

        ensureAdminOrOwner(currentMembership);

        CompanyMembership membership =
                membershipRepository
                        .findByIdAndCompany(
                                membershipId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Membership not found"
                                )
                        );

        System.out.println("CURRENT USER ID: "
                + currentUser.getId());

        System.out.println("MEMBERSHIP USER ID: "
                + membership.getUser().getId());

        // Cannot remove yourself
        if (membership.getUser().getId()
                .equals(currentUser.getId())) {

            System.out.println(
                    "SELF REMOVAL BLOCKED"
            );

            throw new RuntimeException(
                    "You cannot remove yourself from the company"
            );
        }

        // Cannot remove the last OWNER
        if ("OWNER".equals(
                membership.getRole().getName())) {

            long ownerCount =
                    membershipRepository
                            .findByCompanyAndStatus(
                                    company,
                                    "ACTIVE"
                            )
                            .stream()
                            .filter(m ->
                                    "OWNER".equals(
                                            m.getRole().getName()
                                    )
                            )
                            .count();

            if (ownerCount <= 1) {

                throw new RuntimeException(
                        "The last OWNER cannot be removed"
                );
            }
        }

        membership.setStatus("INACTIVE");

        membershipRepository.save(membership);
    }
    private Company getCompany(Long companyId) {

        return companyRepository.findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }

    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        )
                );
    }

    private CompanyMembership verifyMembership(
            Company company,
            User user) {

        return membershipRepository
                .findByCompanyAndUser(company, user)
                .orElseThrow(() ->
                        new RuntimeException(
                                "You are not a member of this company"
                        )
                );
    }

    private void ensureAdminOrOwner(
            CompanyMembership membership) {

        String role = membership
                .getRole()
                .getName();

        if (!role.equals("OWNER") &&
                !role.equals("ADMIN")) {

            throw new RuntimeException(
                    "You do not have permission"
            );
        }
    }

    private MemberResponse toResponse(
            CompanyMembership membership) {

        User user = membership.getUser();

        return MemberResponse.builder()
                .membershipId(membership.getId())
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(membership.getRole().getName())
                .status(membership.getStatus())
                .build();
    }
    @Transactional
    public MemberResponse reactivateMember(
            Long companyId,
            Long membershipId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        User currentUser = getUser(authenticatedEmail);

        CompanyMembership currentMembership =
                verifyMembership(company, currentUser);

        // Only OWNER and ADMIN can reactivate members
        ensureAdminOrOwner(currentMembership);

        CompanyMembership membership =
                membershipRepository
                        .findByIdAndCompany(
                                membershipId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Membership not found"
                                )
                        );

        if ("ACTIVE".equals(membership.getStatus())) {

            throw new RuntimeException(
                    "Member is already active"
            );
        }

        membership.setStatus("ACTIVE");

        CompanyMembership savedMembership =
                membershipRepository.save(membership);

        return toResponse(savedMembership);
    }
}