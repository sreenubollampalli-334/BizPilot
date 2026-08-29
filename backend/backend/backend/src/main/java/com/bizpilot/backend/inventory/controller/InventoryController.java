package com.bizpilot.backend.inventory.controller;

import com.bizpilot.backend.inventory.dto.InventoryResponse;
import com.bizpilot.backend.inventory.dto.StockAdjustmentRequest;
import com.bizpilot.backend.inventory.dto.StockDecreaseRequest;
import com.bizpilot.backend.inventory.dto.StockIncreaseRequest;
import com.bizpilot.backend.inventory.dto.StockMovementResponse;
import com.bizpilot.backend.inventory.service.InventoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies/{companyId}/inventory")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class InventoryController {

    private final InventoryService inventoryService;


    // =========================================================
    // GET CURRENT INVENTORY
    // =========================================================

    @Operation(summary = "Get product inventory")
    @GetMapping("/products/{productId}")
    public ResponseEntity<InventoryResponse> getInventory(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
                inventoryService.getInventory(
                        companyId,
                        productId,
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // INCREASE STOCK
    // =========================================================

    @Operation(summary = "Increase product stock")
    @PostMapping("/products/{productId}/increase")
    public ResponseEntity<InventoryResponse> increaseStock(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            @Valid @RequestBody StockIncreaseRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                inventoryService.increaseStock(
                        companyId,
                        productId,
                        request,
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // DECREASE STOCK
    // =========================================================

    @Operation(summary = "Decrease product stock")
    @PostMapping("/products/{productId}/decrease")
    public ResponseEntity<InventoryResponse> decreaseStock(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            @Valid @RequestBody StockDecreaseRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                inventoryService.decreaseStock(
                        companyId,
                        productId,
                        request,
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // ADJUST STOCK
    // =========================================================

    @Operation(summary = "Adjust product stock")
    @PostMapping("/products/{productId}/adjust")
    public ResponseEntity<InventoryResponse> adjustStock(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            @Valid @RequestBody StockAdjustmentRequest request,
            Authentication authentication) {

        return ResponseEntity.ok(
                inventoryService.adjustStock(
                        companyId,
                        productId,
                        request,
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // MOVEMENT HISTORY
    // =========================================================

    @Operation(summary = "Get stock movement history")
    @GetMapping("/products/{productId}/movements")
    public ResponseEntity<List<StockMovementResponse>> getMovementHistory(
            @PathVariable Long companyId,
            @PathVariable Long productId,
            Authentication authentication) {

        return ResponseEntity.ok(
                inventoryService.getMovementHistory(
                        companyId,
                        productId,
                        authentication.getName()
                )
        );
    }


    // =========================================================
    // LOW STOCK
    // =========================================================

    @Operation(summary = "Get low stock products")
    @GetMapping("/low-stock")
    public ResponseEntity<List<InventoryResponse>> getLowStockProducts(
            @PathVariable Long companyId,
            Authentication authentication) {

        return ResponseEntity.ok(
                inventoryService.getLowStockProducts(
                        companyId,
                        authentication.getName()
                )
        );
    }
}