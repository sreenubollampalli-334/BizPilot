package com.bizpilot.backend.Authentication.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {

            filterChain.doFilter(request, response);

            return;
        }

        String authHeader = request.getHeader("Authorization");

        System.out.println("\n========== JWT DEBUG ==========");
        System.out.println("REQUEST: "
                + request.getMethod()
                + " "
                + request.getRequestURI());

        System.out.println("AUTH HEADER EXISTS: "
                + (authHeader != null));

        if (authHeader != null) {
            System.out.println("STARTS WITH BEARER: "
                    + authHeader.startsWith("Bearer "));
        }

        System.out.println("===============================");

        // No JWT
        if (authHeader == null ||
                !authHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String jwt = authHeader.substring(7);

        try {

            System.out.println("Validating JWT...");

            if (!jwtService.isTokenValid(jwt)) {

                System.out.println("❌ JWT IS INVALID");

                filterChain.doFilter(request, response);
                return;
            }

            System.out.println("✅ JWT IS VALID");

            String email = jwtService.extractEmail(jwt);

            System.out.println("EMAIL FROM JWT: " + email);

            if (email != null &&
                    SecurityContextHolder
                            .getContext()
                            .getAuthentication() == null) {

                UserDetails userDetails =
                        userDetailsService
                                .loadUserByUsername(email);

                System.out.println(
                        "USER LOADED: "
                                + userDetails.getUsername()
                );
                System.out.println(
                        "AUTHORITIES: " +
                                userDetails.getAuthorities()
                );

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authentication);

                System.out.println(
                        "✅ AUTHENTICATION SET"
                );

                System.out.println(
                        "AUTHENTICATED USER: "
                                + SecurityContextHolder
                                .getContext()
                                .getAuthentication()
                                .getName()
                );
            }

        } catch (Exception exception) {

            System.out.println(
                    "\n❌ JWT AUTHENTICATION FAILED"
            );

            exception.printStackTrace();
        }

        filterChain.doFilter(request, response);
    }
}