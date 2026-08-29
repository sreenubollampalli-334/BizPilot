package com.bizpilot.backend.Authentication.security;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService
        implements UserDetailsService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    @Override
    public UserDetails loadUserByUsername(String email) {

        // ==========================================
        // FIND USER
        // ==========================================

        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(() ->
                                new UsernameNotFoundException(
                                        "User not found"
                                )
                        );

        // ==========================================
        // FIND ACTIVE MEMBERSHIP WITH ROLE
        // ==========================================

        CompanyMembership membership =
                membershipRepository
                        .findByUserAndStatusWithRole(
                                user,
                                "ACTIVE"
                        )
                        .stream()
                        .findFirst()
                        .orElseThrow(() ->
                                new UsernameNotFoundException(
                                        "Active company membership not found"
                                )
                        );

        // ==========================================
        // GET ROLE
        // ==========================================

        String role =
                membership
                        .getRole()
                        .getName();

        // ==========================================
        // SPRING SECURITY USER
        // ==========================================

        return org.springframework.security.core.userdetails.User
                .withUsername(
                        user.getEmail()
                )
                .password(
                        user.getPassword()
                )
                .authorities(
                        "ROLE_" + role
                )
                .accountLocked(false)
                .disabled(
                        !"ACTIVE".equals(
                                user.getStatus()
                        )
                )
                .build();
    }
}