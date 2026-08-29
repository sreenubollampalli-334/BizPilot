package com.bizpilot.backend.inventory.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.enums.ProductStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import com.bizpilot.backend.company.service.AuditLogService;
import com.bizpilot.backend.inventory.dto.InventoryResponse;
import com.bizpilot.backend.inventory.dto.StockAdjustmentRequest;
import com.bizpilot.backend.inventory.dto.StockDecreaseRequest;
import com.bizpilot.backend.inventory.dto.StockIncreaseRequest;
import com.bizpilot.backend.inventory.dto.StockMovementResponse;
import com.bizpilot.backend.inventory.entity.StockMovement;
import com.bizpilot.backend.inventory.enums.StockMovementType;
import com.bizpilot.backend.inventory.repository.StockMovementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final ProductRepository productRepository;
    private final StockMovementRepository stockMovementRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    // =========================================================
    // AUDIT LOG
    // =========================================================

    private final AuditLogService auditLogService;


    // =========================================================
    // INCREASE STOCK
    // =========================================================

    @Transactional
    public InventoryResponse increaseStock(
            Long companyId,
            Long productId,
            StockIncreaseRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Product product =
                getProductForUpdate(
                        productId,
                        company
                );

        validateProduct(product);

        BigDecimal quantity =
                request.getQuantity();

        validatePositiveQuantity(quantity);

        BigDecimal previousStock =
                product.getCurrentStock();

        BigDecimal newStock =
                previousStock.add(quantity);

        product.setCurrentStock(newStock);

        productRepository.save(product);

        StockMovement movement =
                StockMovement.builder()
                        .company(company)
                        .product(product)
                        .movementType(
                                StockMovementType.PURCHASE
                        )
                        .quantity(quantity)
                        .previousStock(previousStock)
                        .newStock(newStock)
                        .reason(
                                normalize(
                                        request.getReason()
                                )
                        )
                        .reference(
                                normalize(
                                        request.getReference()
                                )
                        )
                        .build();

        stockMovementRepository.save(movement);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "STOCK_INCREASED",
                "PRODUCT",
                product.getId(),
                "Stock increased for product "
                        + product.getName()
                        + " by "
                        + quantity
                        + " "
                        + product.getUnit(),
                authenticatedEmail
        );


        return toInventoryResponse(product);
    }


    // =========================================================
    // INCREASE STOCK - SALE RETURN
    // =========================================================

    @Transactional
    public InventoryResponse increaseStockForSaleReturn(
            Long companyId,
            Long productId,
            StockIncreaseRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Product product =
                getProductForUpdate(
                        productId,
                        company
                );

        validateProduct(product);

        BigDecimal quantity =
                request.getQuantity();

        validatePositiveQuantity(quantity);

        BigDecimal previousStock =
                product.getCurrentStock();

        BigDecimal newStock =
                previousStock.add(quantity);

        product.setCurrentStock(newStock);

        productRepository.save(product);

        StockMovement movement =
                StockMovement.builder()
                        .company(company)
                        .product(product)
                        .movementType(
                                StockMovementType.SALE_RETURN
                        )
                        .quantity(quantity)
                        .previousStock(previousStock)
                        .newStock(newStock)
                        .reason(
                                normalize(
                                        request.getReason()
                                )
                        )
                        .reference(
                                normalize(
                                        request.getReference()
                                )
                        )
                        .build();

        stockMovementRepository.save(movement);


        // =====================================================
        // AUDIT LOG - SALE RETURN
        // =====================================================

        auditLogService.log(
                companyId,
                "STOCK_RETURNED",
                "PRODUCT",
                product.getId(),
                "Stock returned for product "
                        + product.getName()
                        + " by "
                        + quantity
                        + " "
                        + product.getUnit(),
                authenticatedEmail
        );


        return toInventoryResponse(product);
    }


    // =========================================================
    // DECREASE STOCK
    // =========================================================

    @Transactional
    public InventoryResponse decreaseStock(
            Long companyId,
            Long productId,
            StockDecreaseRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Product product =
                getProductForUpdate(
                        productId,
                        company
                );

        validateProduct(product);

        BigDecimal quantity =
                request.getQuantity();

        validatePositiveQuantity(quantity);

        BigDecimal previousStock =
                product.getCurrentStock();

        if (previousStock.compareTo(quantity) < 0) {

            throw new RuntimeException(
                    "Insufficient stock. Available stock: "
                            + previousStock
            );
        }

        BigDecimal newStock =
                previousStock.subtract(quantity);

        product.setCurrentStock(newStock);

        productRepository.save(product);

        StockMovement movement =
                StockMovement.builder()
                        .company(company)
                        .product(product)
                        .movementType(
                                StockMovementType.SALE
                        )
                        .quantity(
                                quantity.negate()
                        )
                        .previousStock(previousStock)
                        .newStock(newStock)
                        .reason(
                                normalize(
                                        request.getReason()
                                )
                        )
                        .reference(
                                normalize(
                                        request.getReference()
                                )
                        )
                        .build();

        stockMovementRepository.save(movement);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "STOCK_DECREASED",
                "PRODUCT",
                product.getId(),
                "Stock decreased for product "
                        + product.getName()
                        + " by "
                        + quantity
                        + " "
                        + product.getUnit(),
                authenticatedEmail
        );


        return toInventoryResponse(product);
    }


    // =========================================================
    // ADJUST STOCK
    // =========================================================

    @Transactional
    public InventoryResponse adjustStock(
            Long companyId,
            Long productId,
            StockAdjustmentRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Product product =
                getProductForUpdate(
                        productId,
                        company
                );

        validateProduct(product);

        BigDecimal adjustedStock =
                request.getAdjustedStock();

        validateNonNegativeStock(adjustedStock);

        BigDecimal previousStock =
                product.getCurrentStock();

        if (previousStock.compareTo(adjustedStock) == 0) {

            throw new RuntimeException(
                    "Adjusted stock is the same as current stock"
            );
        }

        BigDecimal difference =
                adjustedStock.subtract(previousStock);

        product.setCurrentStock(adjustedStock);

        productRepository.save(product);

        StockMovement movement =
                StockMovement.builder()
                        .company(company)
                        .product(product)
                        .movementType(
                                StockMovementType.ADJUSTMENT
                        )
                        .quantity(difference)
                        .previousStock(previousStock)
                        .newStock(adjustedStock)
                        .reason(
                                normalize(
                                        request.getReason()
                                )
                        )
                        .reference(
                                normalize(
                                        request.getReference()
                                )
                        )
                        .build();

        stockMovementRepository.save(movement);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "STOCK_ADJUSTED",
                "PRODUCT",
                product.getId(),
                "Stock adjusted for product "
                        + product.getName()
                        + " from "
                        + previousStock
                        + " to "
                        + adjustedStock,
                authenticatedEmail
        );


        return toInventoryResponse(product);
    }


    // =========================================================
    // GET CURRENT INVENTORY
    // =========================================================

    @Transactional(readOnly = true)
    public InventoryResponse getInventory(
            Long companyId,
            Long productId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Product product =
                productRepository
                        .findByIdAndCompany(
                                productId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                )
                        );

        return toInventoryResponse(product);
    }


    // =========================================================
    // GET MOVEMENT HISTORY
    // =========================================================

    @Transactional(readOnly = true)
    public List<StockMovementResponse> getMovementHistory(
            Long companyId,
            Long productId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Product product =
                productRepository
                        .findByIdAndCompany(
                                productId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found"
                                )
                        );

        return stockMovementRepository
                .findByCompanyAndProductOrderByCreatedAtDesc(
                        company,
                        product
                )
                .stream()
                .map(this::toMovementResponse)
                .toList();
    }


    // =========================================================
    // GET LOW STOCK PRODUCTS
    // =========================================================

    @Transactional(readOnly = true)
    public List<InventoryResponse> getLowStockProducts(
            Long companyId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        return productRepository
                .findLowStockProducts(company)
                .stream()
                .map(this::toInventoryResponse)
                .toList();
    }


    // =========================================================
    // COMPANY
    // =========================================================

    private Company getCompany(
            Long companyId) {

        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }


    // =========================================================
    // MEMBERSHIP
    // =========================================================

    private CompanyMembership getActiveMembership(
            Company company,
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        CompanyMembership membership =
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                user
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "You are not a member of this company"
                                )
                        );

        if (!"ACTIVE".equals(
                membership.getStatus())) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        return membership;
    }


    // =========================================================
    // PERMISSION
    // =========================================================

    private void checkManagePermission(
            CompanyMembership membership) {

        String role =
                membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to manage inventory"
            );
        }
    }


    // =========================================================
    // PRODUCT WITH DATABASE LOCK
    // =========================================================

    private Product getProductForUpdate(
            Long productId,
            Company company) {

        return productRepository
                .findByIdAndCompanyForUpdate(
                        productId,
                        company
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Product not found"
                        )
                );
    }


    // =========================================================
    // PRODUCT VALIDATION
    // =========================================================

    private void validateProduct(
            Product product) {

        if (product.getStatus()
                != ProductStatus.ACTIVE) {

            throw new RuntimeException(
                    "Cannot modify inventory of an inactive product"
            );
        }
    }


    // =========================================================
    // QUANTITY VALIDATION
    // =========================================================

    private void validatePositiveQuantity(
            BigDecimal quantity) {

        if (quantity == null
                || quantity.compareTo(
                BigDecimal.ZERO
        ) <= 0) {

            throw new RuntimeException(
                    "Quantity must be greater than zero"
            );
        }
    }


    private void validateNonNegativeStock(
            BigDecimal stock) {

        if (stock == null
                || stock.compareTo(
                BigDecimal.ZERO
        ) < 0) {

            throw new RuntimeException(
                    "Stock cannot be negative"
            );
        }
    }


    // =========================================================
    // STRING NORMALIZATION
    // =========================================================

    private String normalize(
            String value) {

        if (value == null) {
            return null;
        }

        String trimmed =
                value.trim();

        return trimmed.isEmpty()
                ? null
                : trimmed;
    }


    // =========================================================
    // INVENTORY RESPONSE
    // =========================================================

    private InventoryResponse toInventoryResponse(
            Product product) {

        boolean lowStock =
                product.getCurrentStock()
                        .compareTo(
                                product.getMinimumStock()
                        ) <= 0;

        return InventoryResponse.builder()
                .productId(
                        product.getId()
                )
                .sku(
                        product.getSku()
                )
                .productName(
                        product.getName()
                )
                .unit(
                        product.getUnit()
                )
                .currentStock(
                        product.getCurrentStock()
                )
                .minimumStock(
                        product.getMinimumStock()
                )
                .lowStock(
                        lowStock
                )
                .build();
    }


    // =========================================================
    // MOVEMENT RESPONSE
    // =========================================================

    private StockMovementResponse toMovementResponse(
            StockMovement movement) {

        Product product =
                movement.getProduct();

        return StockMovementResponse.builder()
                .id(
                        movement.getId()
                )
                .productId(
                        product.getId()
                )
                .sku(
                        product.getSku()
                )
                .productName(
                        product.getName()
                )
                .movementType(
                        movement.getMovementType()
                )
                .quantity(
                        movement.getQuantity()
                )
                .previousStock(
                        movement.getPreviousStock()
                )
                .newStock(
                        movement.getNewStock()
                )
                .reason(
                        movement.getReason()
                )
                .reference(
                        movement.getReference()
                )
                .createdAt(
                        movement.getCreatedAt()
                )
                .build();
    }
}