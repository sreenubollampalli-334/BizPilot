package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateProductRequest;
import com.bizpilot.backend.company.dto.ProductResponse;
import com.bizpilot.backend.company.dto.UpdateProductRequest;
import com.bizpilot.backend.company.entity.Category;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.enums.CategoryStatus;
import com.bizpilot.backend.company.enums.ProductStatus;
import com.bizpilot.backend.company.repository.CategoryRepository;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CompanyRepository companyRepository;
    private final CategoryRepository categoryRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    // =========================================================
    // AUDIT LOG
    // =========================================================

    private final AuditLogService auditLogService;


    // =========================================================
    // CREATE PRODUCT
    // =========================================================

    @Transactional
    public ProductResponse createProduct(
            Long companyId,
            CreateProductRequest request,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Category category =
                categoryRepository
                        .findByIdAndCompany(
                                request.getCategoryId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Category not found in this company"
                                )
                        );

        if (category.getStatus()
                != CategoryStatus.ACTIVE) {

            throw new RuntimeException(
                    "Cannot create product under an inactive category"
            );
        }

        String sku =
                request.getSku()
                        .trim()
                        .toUpperCase();

        if (productRepository.existsByCompanyAndSku(
                company,
                sku)) {

            throw new RuntimeException(
                    "Product with this SKU already exists"
            );
        }

        validatePrices(
                request.getPurchasePrice(),
                request.getSellingPrice()
        );

        Product product =
                Product.builder()
                        .company(company)
                        .category(category)
                        .sku(sku)
                        .name(
                                request.getName()
                                        .trim()
                        )
                        .description(
                                request.getDescription() == null
                                        ? null
                                        : request.getDescription()
                                        .trim()
                        )
                        .unit(
                                request.getUnit()
                                        .trim()
                                        .toUpperCase()
                        )
                        .purchasePrice(
                                request.getPurchasePrice()
                        )
                        .sellingPrice(
                                request.getSellingPrice()
                        )
                        .currentStock(
                                BigDecimal.ZERO
                        )
                        .minimumStock(
                                request.getMinimumStock()
                        )
                        .status(
                                ProductStatus.ACTIVE
                        )
                        .build();

        Product savedProduct =
                productRepository.save(product);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "PRODUCT_CREATED",
                "PRODUCT",
                savedProduct.getId(),
                "Product "
                        + savedProduct.getName()
                        + " was created",
                authenticatedEmail
        );


        return toResponse(savedProduct);
    }


    // =========================================================
    // GET ALL PRODUCTS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ProductResponse> getProducts(
            Long companyId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        return productRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // GET SINGLE PRODUCT
    // =========================================================

    @Transactional(readOnly = true)
    public ProductResponse getProduct(
            Long companyId,
            Long productId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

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

        return toResponse(product);
    }


    // =========================================================
    // UPDATE PRODUCT
    // =========================================================

    @Transactional
    public ProductResponse updateProduct(
            Long companyId,
            Long productId,
            UpdateProductRequest request,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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

        Category category =
                categoryRepository
                        .findByIdAndCompany(
                                request.getCategoryId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Category not found in this company"
                                )
                        );

        if (category.getStatus()
                != CategoryStatus.ACTIVE) {

            throw new RuntimeException(
                    "Cannot assign product to an inactive category"
            );
        }

        String sku =
                request.getSku()
                        .trim()
                        .toUpperCase();

        if (productRepository
                .existsByCompanyAndSkuAndIdNot(
                        company,
                        sku,
                        productId
                )) {

            throw new RuntimeException(
                    "Another product with this SKU already exists"
            );
        }

        validatePrices(
                request.getPurchasePrice(),
                request.getSellingPrice()
        );

        product.setCategory(category);

        product.setSku(sku);

        product.setName(
                request.getName()
                        .trim()
        );

        product.setDescription(
                request.getDescription() == null
                        ? null
                        : request.getDescription()
                        .trim()
        );

        product.setUnit(
                request.getUnit()
                        .trim()
                        .toUpperCase()
        );

        product.setPurchasePrice(
                request.getPurchasePrice()
        );

        product.setSellingPrice(
                request.getSellingPrice()
        );

        product.setMinimumStock(
                request.getMinimumStock()
        );

        Product updatedProduct =
                productRepository.save(product);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "PRODUCT_UPDATED",
                "PRODUCT",
                updatedProduct.getId(),
                "Product "
                        + updatedProduct.getName()
                        + " was updated",
                authenticatedEmail
        );


        return toResponse(updatedProduct);
    }


    // =========================================================
    // DEACTIVATE PRODUCT
    // =========================================================

    @Transactional
    public ProductResponse deactivateProduct(
            Long companyId,
            Long productId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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

        if (product.getStatus()
                == ProductStatus.INACTIVE) {

            throw new RuntimeException(
                    "Product is already inactive"
            );
        }

        product.setStatus(
                ProductStatus.INACTIVE
        );

        Product savedProduct =
                productRepository.save(product);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "PRODUCT_DEACTIVATED",
                "PRODUCT",
                savedProduct.getId(),
                "Product "
                        + savedProduct.getName()
                        + " was deactivated",
                authenticatedEmail
        );


        return toResponse(savedProduct);
    }


    // =========================================================
    // REACTIVATE PRODUCT
    // =========================================================

    @Transactional
    public ProductResponse reactivateProduct(
            Long companyId,
            Long productId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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

        if (product.getStatus()
                == ProductStatus.ACTIVE) {

            throw new RuntimeException(
                    "Product is already active"
            );
        }

        product.setStatus(
                ProductStatus.ACTIVE
        );

        Product savedProduct =
                productRepository.save(product);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "PRODUCT_REACTIVATED",
                "PRODUCT",
                savedProduct.getId(),
                "Product "
                        + savedProduct.getName()
                        + " was reactivated",
                authenticatedEmail
        );


        return toResponse(savedProduct);
    }


    // =========================================================
    // GET COMPANY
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
    // GET ACTIVE MEMBERSHIP
    // =========================================================

    private CompanyMembership getActiveMembership(
            Company company,
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(
                                authenticatedEmail
                        )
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
    // CHECK PERMISSION
    // =========================================================

    private void checkManagePermission(
            CompanyMembership membership) {

        String role =
                membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to manage products"
            );
        }
    }


    // =========================================================
    // VALIDATE PRICES
    // =========================================================

    private void validatePrices(
            BigDecimal purchasePrice,
            BigDecimal sellingPrice) {

        if (purchasePrice.compareTo(
                BigDecimal.ZERO
        ) < 0) {

            throw new RuntimeException(
                    "Purchase price cannot be negative"
            );
        }

        if (sellingPrice.compareTo(
                BigDecimal.ZERO
        ) < 0) {

            throw new RuntimeException(
                    "Selling price cannot be negative"
            );
        }
    }


    // =========================================================
    // RESPONSE
    // =========================================================

    private ProductResponse toResponse(
            Product product) {

        boolean lowStock =
                product.getCurrentStock()
                        .compareTo(
                                product.getMinimumStock()
                        ) <= 0;

        return ProductResponse.builder()
                .id(product.getId())
                .companyId(
                        product.getCompany().getId()
                )
                .categoryId(
                        product.getCategory().getId()
                )
                .categoryName(
                        product.getCategory().getName()
                )
                .sku(product.getSku())
                .name(product.getName())
                .description(
                        product.getDescription()
                )
                .unit(product.getUnit())
                .purchasePrice(
                        product.getPurchasePrice()
                )
                .sellingPrice(
                        product.getSellingPrice()
                )
                .currentStock(
                        product.getCurrentStock()
                )
                .minimumStock(
                        product.getMinimumStock()
                )
                .lowStock(lowStock)
                .status(
                        product.getStatus()
                )
                .createdAt(
                        product.getCreatedAt()
                )
                .updatedAt(
                        product.getUpdatedAt()
                )
                .build();
    }
}