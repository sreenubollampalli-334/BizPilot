package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.LowStockProductResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerInventoryService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final ProductRepository productRepository;


    // =========================================================
    // LOW STOCK PRODUCTS
    // =========================================================

    @Transactional(readOnly = true)
    public List<LowStockProductResponse> getLowStockProducts(
            String userEmail
    ) {

        // =====================================================
        // FIND USER
        // =====================================================

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


        // =====================================================
        // FIND ACTIVE MEMBERSHIP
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


        Company company =
                membership.getCompany();


        // =====================================================
        // FIND LOW STOCK PRODUCTS
        // =====================================================

        List<Product> products =
                productRepository
                        .findLowStockProducts(
                                company
                        );


        // =====================================================
        // CONVERT TO RESPONSE
        // =====================================================

        return products
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // =========================================================
    // MAP PRODUCT
    // =========================================================

    private LowStockProductResponse mapToResponse(
            Product product
    ) {

        String categoryName = null;

        if (product.getCategory() != null) {

            categoryName =
                    product.getCategory()
                            .getName();
        }


        return LowStockProductResponse
                .builder()
                .id(product.getId())
                .sku(product.getSku())
                .name(product.getName())
                .unit(product.getUnit())
                .currentStock(
                        product.getCurrentStock()
                )
                .minimumStock(
                        product.getMinimumStock()
                )
                .category(categoryName)
                .build();
    }
}