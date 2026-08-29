package com.bizpilot.backend.company.controller;

import com.bizpilot.backend.company.dto.LowStockProductResponse;
import com.bizpilot.backend.company.service.ManagerInventoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/manager/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ManagerInventoryController {

    private final ManagerInventoryService managerInventoryService;


    @Operation(
            summary = "Get low stock products for manager"
    )
    @GetMapping("/low-stock")
    @PreAuthorize(
            "hasAnyRole('OWNER', 'MANAGER')"
    )
    public ResponseEntity<List<LowStockProductResponse>>
    getLowStockProducts(
            Authentication authentication
    ) {

        List<LowStockProductResponse> response =
                managerInventoryService
                        .getLowStockProducts(
                                authentication.getName()
                        );

        return ResponseEntity.ok(response);
    }
}