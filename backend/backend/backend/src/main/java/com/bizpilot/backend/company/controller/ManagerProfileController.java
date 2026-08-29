package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.Authentication.dto.UserResponse;
import com.bizpilot.backend.company.dto.UpdateManagerProfileRequest;
import com.bizpilot.backend.company.service.ManagerProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/manager/profile")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ManagerProfileController {

    private final ManagerProfileService managerProfileService;


    // ==========================================
    // GET MANAGER PROFILE
    // ==========================================

    @Operation(
            summary = "Get current manager profile"
    )
    @GetMapping
    public ResponseEntity<UserResponse> getProfile(
            Authentication authentication
    ) {

        if (
                authentication == null ||
                        !authentication.isAuthenticated()
        ) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }


        return ResponseEntity.ok(
                managerProfileService.getProfile(
                        authentication.getName()
                )
        );
    }


    // ==========================================
    // UPDATE MANAGER PROFILE
    // ==========================================

    @Operation(
            summary = "Update current manager profile"
    )
    @PutMapping
    public ResponseEntity<UserResponse> updateProfile(

            @Valid
            @RequestBody
            UpdateManagerProfileRequest request,

            Authentication authentication
    ) {

        if (
                authentication == null ||
                        !authentication.isAuthenticated()
        ) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }


        return ResponseEntity.ok(
                managerProfileService.updateProfile(
                        authentication.getName(),
                        request
                )
        );
    }
}