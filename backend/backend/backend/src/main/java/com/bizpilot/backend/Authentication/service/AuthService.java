package com.bizpilot.backend.Authentication.service;

import com.bizpilot.backend.Authentication.dto.AuthResponse;
import com.bizpilot.backend.Authentication.dto.LoginRequest;
import com.bizpilot.backend.Authentication.dto.RegisterRequest;
import com.bizpilot.backend.Authentication.dto.UserResponse;
import com.bizpilot.backend.Authentication.entity.Role;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.RoleRepository;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.Authentication.security.JwtService;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;

    private final CompanyRepository companyRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final RoleRepository roleRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    @Value("${app.jwt.access-token-expiration}")
    private long accessTokenExpiration;


    // =========================================================
    // REGISTER
    // =========================================================

    @Transactional
    public UserResponse register(
            RegisterRequest request
    ) {

        // =====================================================
        // NORMALIZE EMAIL
        // =====================================================

        String email =
                request.getEmail()
                        .toLowerCase()
                        .trim();


        // =====================================================
        // CHECK EXISTING USER
        // =====================================================

        if (
                userRepository.existsByEmail(
                        email
                )
        ) {

            throw new RuntimeException(
                    "Email is already registered"
            );
        }


        // =====================================================
        // NORMALIZE COMPANY NAME
        // =====================================================

        String companyName =
                request.getCompanyName()
                        .trim();


        // =====================================================
        // CREATE COMPANY
        // =====================================================

        Company company =
                Company.builder()

                        .name(
                                companyName
                        )

                        .email(
                                email
                        )

                        .phone(
                                request.getPhone()
                        )

                        .status(
                                "ACTIVE"
                        )

                        .build();


        Company savedCompany =
                companyRepository.save(
                        company
                );


        // =====================================================
        // FIND OWNER ROLE
        // =====================================================

        Role ownerRole =
                roleRepository
                        .findByName("OWNER")
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "OWNER role not found"
                                )
                        );


        // =====================================================
        // CREATE USER
        // =====================================================

        User user =
                User.builder()

                        .company(
                                savedCompany
                        )

                        .name(
                                request.getName()
                        )

                        .email(
                                email
                        )

                        .password(
                                passwordEncoder.encode(
                                        request.getPassword()
                                )
                        )

                        .phone(
                                request.getPhone()
                        )

                        .status(
                                "ACTIVE"
                        )

                        .build();


        User savedUser =
                userRepository.save(
                        user
                );


        // =====================================================
        // CREATE OWNER MEMBERSHIP
        // =====================================================

        CompanyMembership ownerMembership =
                CompanyMembership.builder()

                        .company(
                                savedCompany
                        )

                        .user(
                                savedUser
                        )

                        .role(
                                ownerRole
                        )

                        .status(
                                "ACTIVE"
                        )

                        .build();


        membershipRepository.save(
                ownerMembership
        );


        // =====================================================
        // RETURN USER RESPONSE
        // =====================================================

        return buildUserResponse(
                savedUser
        );
    }


    // =========================================================
    // LOGIN
    // =========================================================

    @Transactional(readOnly = true)
    public AuthResponse login(
            LoginRequest request
    ) {

        // =====================================================
        // NORMALIZE EMAIL
        // =====================================================

        String email =
                request.getEmail()
                        .toLowerCase()
                        .trim();


        // =====================================================
        // FIND USER
        // =====================================================

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invalid email or password"
                                )
                        );


        // =====================================================
        // CHECK PASSWORD
        // =====================================================

        if (
                !passwordEncoder.matches(
                        request.getPassword(),
                        user.getPassword()
                )
        ) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }


        // =====================================================
        // CHECK USER STATUS
        // =====================================================

        if (
                !"ACTIVE".equals(
                        user.getStatus()
                )
        ) {

            throw new RuntimeException(
                    "User account is inactive"
            );
        }


        // =====================================================
        // CHECK ACTIVE MEMBERSHIP
        // =====================================================

        CompanyMembership membership =
                membershipRepository
                        .findByUserAndStatus(
                                user,
                                "ACTIVE"
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Active company membership not found"
                                )
                        );


        // =====================================================
        // CHECK ROLE
        // =====================================================

        if (
                membership.getRole() == null
        ) {

            throw new RuntimeException(
                    "User role is not configured"
            );
        }


        // =====================================================
        // GENERATE JWT
        // =====================================================

        String accessToken =
                jwtService.generateAccessToken(
                        user.getId(),
                        user.getEmail()
                );


        // =====================================================
        // USER RESPONSE
        // =====================================================

        UserResponse userResponse =
                buildUserResponse(
                        user
                );


        // =====================================================
        // RETURN AUTH RESPONSE
        // =====================================================

        return AuthResponse.builder()

                .accessToken(
                        accessToken
                )

                .tokenType(
                        "Bearer"
                )

                .expiresIn(
                        accessTokenExpiration / 1000
                )

                .user(
                        userResponse
                )

                .build();
    }


    // =========================================================
    // CURRENT USER
    // =========================================================

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(
            String email
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );


        return buildUserResponse(
                user
        );
    }


    // =========================================================
    // BUILD USER RESPONSE
    // =========================================================

    private UserResponse buildUserResponse(
            User user
    ) {

        Company company =
                user.getCompany();


        // =====================================================
        // FIND ACTIVE MEMBERSHIP
        // =====================================================

        CompanyMembership membership =
                membershipRepository
                        .findByUserAndStatus(
                                user,
                                "ACTIVE"
                        )
                        .orElse(null);


        String role = null;


        if (
                membership != null &&
                        membership.getRole() != null
        ) {

            role =
                    membership
                            .getRole()
                            .getName();
        }


        // =====================================================
        // BUILD RESPONSE
        // =====================================================

        return UserResponse.builder()

                .id(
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

                .status(
                        user.getStatus()
                )

                .companyId(
                        company != null
                                ? company.getId()
                                : null
                )

                .companyName(
                        company != null
                                ? company.getName()
                                : null
                )

                .role(
                        role
                )

                .build();
    }
}