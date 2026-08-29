package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.AddMemberRequest;
import com.bizpilot.backend.company.dto.MemberResponse;
import com.bizpilot.backend.company.dto.UpdateMemberRoleRequest;
import com.bizpilot.backend.company.service.CompanyMembershipService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/members")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class CompanyMembershipController {

    private final CompanyMembershipService membershipService;

    @GetMapping
    public ResponseEntity<List<MemberResponse>> getMembers(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                membershipService.getMembers(
                        companyId,
                        authentication.getName()
                )
        );
    }

    @PostMapping
    public ResponseEntity<MemberResponse> addMember(
            @PathVariable Long companyId,
            @Valid @RequestBody AddMemberRequest request,
            Authentication authentication) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        membershipService.addMember(
                                companyId,
                                request,
                                authentication.getName()
                        )
                );
    }

    @PutMapping("/{membershipId}/role")
    public ResponseEntity<MemberResponse> updateRole(
            @PathVariable Long companyId,
            @PathVariable Long membershipId,
            @Valid @RequestBody UpdateMemberRoleRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                membershipService.updateRole(
                        companyId,
                        membershipId,
                        request,
                        authentication.getName()
                )
        );
    }

    @DeleteMapping("/{membershipId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long companyId,
            @PathVariable Long membershipId,
            Authentication authentication) {

        membershipService.removeMember(
                companyId,
                membershipId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }
    @PostMapping("/{membershipId}/reactivate")
    public ResponseEntity<MemberResponse> reactivateMember(
            @PathVariable Long companyId,
            @PathVariable Long membershipId,
            Authentication authentication) {

        return ResponseEntity.ok(
                membershipService.reactivateMember(
                        companyId,
                        membershipId,
                        authentication.getName()
                )
        );
    }
}