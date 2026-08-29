package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.Role;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.RoleRepository;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CompanyResponse;
import com.bizpilot.backend.company.dto.CreateCompanyRequest;
import com.bizpilot.backend.company.dto.UpdateCompanyRequest;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final UserRepository userRepository;

    private final RoleRepository roleRepository;


    // ==========================================
    // CREATE COMPANY
    // ==========================================

    @Transactional
    public CompanyResponse createCompany(
            CreateCompanyRequest request,
            String userEmail) {

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


        String email =
                request.getEmail()
                        .toLowerCase()
                        .trim();


        if (
                companyRepository.existsByEmail(
                        email
                )
        ) {

            throw new RuntimeException(
                    "Company email is already registered"
            );
        }


        Company company =
                Company.builder()

                        .name(
                                request
                                        .getName()
                                        .trim()
                        )

                        .email(email)

                        .phone(
                                request.getPhone()
                        )

                        .address(
                                request.getAddress()
                        )

                        .city(
                                request.getCity()
                        )

                        .state(
                                request.getState()
                        )

                        .postalCode(
                                request.getPostalCode()
                        )

                        .country(
                                request.getCountry()
                        )

                        .status("ACTIVE")

                        .build();


        Company savedCompany =
                companyRepository.save(
                        company
                );


        Role ownerRole =
                roleRepository
                        .findByName("OWNER")
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "OWNER role not found"
                                )
                        );


        CompanyMembership membership =
                CompanyMembership.builder()

                        .company(
                                savedCompany
                        )

                        .user(user)

                        .role(
                                ownerRole
                        )

                        .status("ACTIVE")

                        .build();


        membershipRepository.save(
                membership
        );


        return mapToResponse(
                savedCompany
        );
    }


    // ==========================================
    // GET COMPANY SETTINGS
    // ==========================================

    @Transactional(readOnly = true)
    public CompanyResponse getCompany(
            Long companyId,
            String userEmail) {

        Company company =
                getCompanyEntity(
                        companyId
                );


        verifyOwner(
                company,
                userEmail
        );


        return mapToResponse(
                company
        );
    }


    // ==========================================
    // UPDATE COMPANY SETTINGS
    // ==========================================

    @Transactional
    public CompanyResponse updateCompany(
            Long companyId,
            UpdateCompanyRequest request,
            String userEmail) {

        Company company =
                getCompanyEntity(
                        companyId
                );


        // Only owner can change company settings
        verifyOwner(
                company,
                userEmail
        );


        String newEmail =
                request
                        .getEmail()
                        .toLowerCase()
                        .trim();


        // ======================================
        // EMAIL CHANGE
        // ======================================

        if (
                !company
                        .getEmail()
                        .equalsIgnoreCase(
                                newEmail
                        )
        ) {

            if (
                    companyRepository
                            .existsByEmail(
                                    newEmail
                            )
            ) {

                throw new RuntimeException(
                        "Another company already uses this email"
                );
            }

            company.setEmail(
                    newEmail
            );
        }


        // ======================================
        // UPDATE INFORMATION
        // ======================================

        company.setName(
                request
                        .getName()
                        .trim()
        );

        company.setPhone(
                request.getPhone()
        );

        company.setAddress(
                request.getAddress()
        );

        company.setCity(
                request.getCity()
        );

        company.setState(
                request.getState()
        );

        company.setPostalCode(
                request.getPostalCode()
        );

        company.setCountry(
                request.getCountry()
        );


        Company updatedCompany =
                companyRepository.save(
                        company
                );


        return mapToResponse(
                updatedCompany
        );
    }


    // ==========================================
    // FIND COMPANY
    // ==========================================

    private Company getCompanyEntity(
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
    // VERIFY OWNER
    // ==========================================

    private void verifyOwner(
            Company company,
            String userEmail
    ) {

        User user =
                userRepository
                        .findByEmail(
                                userEmail
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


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
                    "Only the company owner can access company settings"
            );
        }
    }


    // ==========================================
    // MAP RESPONSE
    // ==========================================

    private CompanyResponse mapToResponse(
            Company company
    ) {

        return CompanyResponse.builder()

                .id(
                        company.getId()
                )

                .name(
                        company.getName()
                )

                .email(
                        company.getEmail()
                )

                .phone(
                        company.getPhone()
                )

                .address(
                        company.getAddress()
                )

                .city(
                        company.getCity()
                )

                .state(
                        company.getState()
                )

                .postalCode(
                        company.getPostalCode()
                )

                .country(
                        company.getCountry()
                )

                .status(
                        company.getStatus()
                )

                .createdAt(
                        company.getCreatedAt()
                )

                .build();
    }
}