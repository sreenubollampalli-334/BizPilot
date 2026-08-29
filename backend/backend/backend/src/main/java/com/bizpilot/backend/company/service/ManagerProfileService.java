package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.dto.UserResponse;
import com.bizpilot.backend.Authentication.entity.Role;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.UpdateManagerProfileRequest;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ManagerProfileService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository
            companyMembershipRepository;


    // ==========================================
    // GET MANAGER PROFILE
    // ==========================================

    @Transactional(readOnly = true)
    public UserResponse getProfile(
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


        // Make sure this user is a manager

        verifyManager(user);


        return buildResponse(user);
    }


    // ==========================================
    // UPDATE MANAGER PROFILE
    // ==========================================

    @Transactional
    public UserResponse updateProfile(
            String email,
            UpdateManagerProfileRequest request
    ) {

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "User not found"
                                )
                        );


        // ======================================
        // VERIFY MANAGER
        // ======================================

        verifyManager(user);


        // ======================================
        // UPDATE PERSONAL INFORMATION ONLY
        // ======================================

        user.setName(
                request.getName()
                        .trim()
        );

        user.setPhone(
                request.getPhone()
        );


        User savedUser =
                userRepository.save(user);


        return buildResponse(
                savedUser
        );
    }


    // ==========================================
    // VERIFY MANAGER
    // ==========================================

    private void verifyManager(
            User user
    ) {

        CompanyMembership membership =
                companyMembershipRepository
                        .findByUserAndStatus(
                                user,
                                "ACTIVE"
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Active membership not found"
                                )
                        );


        Role role =
                membership.getRole();


        if (
                role == null ||
                        !"MANAGER".equalsIgnoreCase(
                                role.getName()
                        )
        ) {

            throw new RuntimeException(
                    "Access denied. Manager role required."
            );
        }
    }


    // ==========================================
    // BUILD RESPONSE
    // ==========================================

    private UserResponse buildResponse(
            User user
    ) {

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
                        user.getCompany() != null
                                ? user.getCompany().getId()
                                : null
                )

                .companyName(
                        user.getCompany() != null
                                ? user.getCompany().getName()
                                : null
                )

                .build();
    }
}