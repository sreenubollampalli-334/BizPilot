package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreatePurchaseRequest;
import com.bizpilot.backend.company.dto.PurchaseCalculationResult;
import com.bizpilot.backend.company.dto.PurchaseItemCalculationResult;
import com.bizpilot.backend.company.dto.PurchaseItemRequest;
import com.bizpilot.backend.company.dto.PurchaseItemResponse;
import com.bizpilot.backend.company.dto.PurchaseResponse;
import com.bizpilot.backend.company.dto.UpdatePurchaseRequest;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.entity.Purchase;
import com.bizpilot.backend.company.entity.PurchaseItem;
import com.bizpilot.backend.company.entity.Vendor;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.PurchaseStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import com.bizpilot.backend.company.repository.PurchaseRepository;
import com.bizpilot.backend.company.repository.VendorRepository;
import com.bizpilot.backend.company.strategy.PurchaseCalculationStrategy;
import com.bizpilot.backend.inventory.dto.StockIncreaseRequest;
import com.bizpilot.backend.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;
    private final ProductRepository productRepository;
    private final PurchaseCalculationStrategy calculationStrategy;
    private final InventoryService inventoryService;
    @Transactional
    public PurchaseResponse createPurchase(
            Long companyId,
            CreatePurchaseRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Vendor vendor =
                getActiveVendor(
                        request.getVendorId(),
                        company
                );

        validateItems(request.getItems());

        PurchaseCalculationResult calculation =
                calculationStrategy.calculate(
                        request.getItems(),
                        request.getDiscountAmount()
                );

        Purchase purchase = Purchase.builder()
                .company(company)
                .vendor(vendor)
                .purchaseNumber(
                        generatePurchaseNumber(company)
                )
                .purchaseDate(request.getPurchaseDate())
                .status(PurchaseStatus.DRAFT)
                .paymentStatus(PaymentStatus.UNPAID)
                .subtotal(calculation.getSubtotal())
                .discountAmount(
                        calculation.getDiscountAmount()
                )
                .taxAmount(
                        calculation.getTaxAmount()
                )
                .grandTotal(
                        calculation.getGrandTotal()
                )
                .notes(trimOrNull(request.getNotes()))
                .build();

        addPurchaseItems(
                purchase,
                request.getItems(),
                calculation
        );

        Purchase savedPurchase =
                purchaseRepository.save(purchase);

        return toResponse(savedPurchase);
    }

    @Transactional(readOnly = true)
    public List<PurchaseResponse> getPurchases(
            Long companyId,
            String authenticatedEmail,
            String search,
            PurchaseStatus status,
            PaymentStatus paymentStatus,
            Long vendorId) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        List<Purchase> purchases;

        if (vendorId != null) {

            Vendor vendor =
                    vendorRepository
                            .findByIdAndCompany(
                                    vendorId,
                                    company
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Vendor not found"
                                    )
                            );

            purchases =
                    purchaseRepository
                            .findByCompanyAndVendor(
                                    company,
                                    vendor
                            );

        } else if (status != null) {

            purchases =
                    purchaseRepository
                            .findByCompanyAndStatus(
                                    company,
                                    status
                            );

        } else if (paymentStatus != null) {

            purchases =
                    purchaseRepository
                            .findByCompanyAndPaymentStatus(
                                    company,
                                    paymentStatus
                            );

        } else {

            purchases =
                    purchaseRepository
                            .findByCompany(company);
        }

        if (search == null ||
                search.trim().isEmpty()) {

            return purchases.stream()
                    .map(this::toResponse)
                    .toList();
        }

        String keyword =
                search.trim().toLowerCase();

        return purchases.stream()
                .filter(purchase ->
                        contains(
                                purchase.getPurchaseNumber(),
                                keyword
                        )
                                ||
                                contains(
                                        purchase.getVendor().getName(),
                                        keyword
                                )
                                ||
                                contains(
                                        purchase.getVendor().getBusinessName(),
                                        keyword
                                )
                )
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PurchaseResponse getPurchase(
            Long companyId,
            Long purchaseId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Purchase purchase =
                getPurchaseForCompany(
                        purchaseId,
                        company
                );

        return toResponse(purchase);
    }

    @Transactional
    public PurchaseResponse updatePurchase(
            Long companyId,
            Long purchaseId,
            UpdatePurchaseRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Purchase purchase =
                getPurchaseForCompany(
                        purchaseId,
                        company
                );

        if (purchase.getStatus()
                != PurchaseStatus.DRAFT) {

            throw new RuntimeException(
                    "Only DRAFT purchases can be updated"
            );
        }

        Vendor vendor =
                getActiveVendor(
                        request.getVendorId(),
                        company
                );

        validateItems(request.getItems());

        PurchaseCalculationResult calculation =
                calculationStrategy.calculate(
                        request.getItems(),
                        request.getDiscountAmount()
                );

        purchase.setVendor(vendor);

        purchase.setPurchaseDate(
                request.getPurchaseDate()
        );

        purchase.setSubtotal(
                calculation.getSubtotal()
        );

        purchase.setDiscountAmount(
                calculation.getDiscountAmount()
        );

        purchase.setTaxAmount(
                calculation.getTaxAmount()
        );

        purchase.setGrandTotal(
                calculation.getGrandTotal()
        );

        purchase.setNotes(
                trimOrNull(request.getNotes())
        );

        purchase.getItems().clear();

        addPurchaseItems(
                purchase,
                request.getItems(),
                calculation
        );

        Purchase updatedPurchase =
                purchaseRepository.save(purchase);

        return toResponse(updatedPurchase);
    }

    @Transactional
    public PurchaseResponse orderPurchase(
            Long companyId,
            Long purchaseId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Purchase purchase =
                getPurchaseForCompany(
                        purchaseId,
                        company
                );

        if (purchase.getStatus()
                != PurchaseStatus.DRAFT) {

            throw new RuntimeException(
                    "Only DRAFT purchases can be ordered"
            );
        }

        if (purchase.getItems() == null ||
                purchase.getItems().isEmpty()) {

            throw new RuntimeException(
                    "Purchase must contain at least one item"
            );
        }

        purchase.setStatus(
                PurchaseStatus.ORDERED
        );

        return toResponse(
                purchaseRepository.save(purchase)
        );
    }

    @Transactional
    public PurchaseResponse cancelPurchase(
            Long companyId,
            Long purchaseId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Purchase purchase =
                getPurchaseForCompany(
                        purchaseId,
                        company
                );

        PurchaseStatus currentStatus =
                purchase.getStatus();

        if (currentStatus != PurchaseStatus.DRAFT &&
                currentStatus != PurchaseStatus.ORDERED) {

            throw new RuntimeException(
                    "Only DRAFT or ORDERED purchases can be cancelled"
            );
        }

        purchase.setStatus(
                PurchaseStatus.CANCELLED
        );

        return toResponse(
                purchaseRepository.save(purchase)
        );
    }

    private Company getCompany(Long companyId) {

        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }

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

    private void checkManagePermission(
            CompanyMembership membership) {

        String role =
                membership.getRole().getName();

        if (!role.equals("OWNER")
                && !role.equals("ADMIN")
                && !role.equals("MANAGER")) {

            throw new RuntimeException(
                    "You do not have permission to manage purchases"
            );
        }
    }

    private Vendor getActiveVendor(
            Long vendorId,
            Company company) {

        Vendor vendor =
                vendorRepository
                        .findByIdAndCompany(
                                vendorId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Vendor not found"
                                )
                        );

        if (vendor.getStatus()
                != com.bizpilot.backend.company.enums.VendorStatus.ACTIVE) {

            throw new RuntimeException(
                    "Vendor is inactive"
            );
        }

        return vendor;
    }

    private void validateItems(
            List<PurchaseItemRequest> items) {

        if (items == null || items.isEmpty()) {

            throw new RuntimeException(
                    "Purchase must contain at least one item"
            );
        }

        for (PurchaseItemRequest item : items) {

            if (item.getQuantity() == null ||
                    item.getQuantity()
                            .compareTo(BigDecimal.ZERO) <= 0) {

                throw new RuntimeException(
                        "Quantity must be greater than zero"
                );
            }

            if (item.getUnitPrice() == null ||
                    item.getUnitPrice()
                            .compareTo(BigDecimal.ZERO) < 0) {

                throw new RuntimeException(
                        "Unit price cannot be negative"
                );
            }

            if (item.getProductId() == null) {

                throw new RuntimeException(
                        "Product is required"
                );
            }
        }
    }

    private void addPurchaseItems(
            Purchase purchase,
            List<PurchaseItemRequest> requests,
            PurchaseCalculationResult calculation) {

        for (int i = 0; i < requests.size(); i++) {

            PurchaseItemRequest request =
                    requests.get(i);

            PurchaseItemCalculationResult calculated =
                    calculation.getItems().get(i);

            Product product =
                    productRepository
                            .findByIdAndCompany(
                                    request.getProductId(),
                                    purchase.getCompany()
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Product not found: "
                                                    + request.getProductId()
                                    )
                            );

            PurchaseItem item =
                    PurchaseItem.builder()
                            .product(product)
                            .quantity(
                                    calculated.getQuantity()
                            )
                            .unitPrice(
                                    calculated.getUnitPrice()
                            )
                            .discountAmount(
                                    calculated.getDiscountAmount()
                            )
                            .taxRate(
                                    calculated.getTaxRate()
                            )
                            .taxAmount(
                                    calculated.getTaxAmount()
                            )
                            .totalAmount(
                                    calculated.getTotalAmount()
                            )
                            .build();

            purchase.addItem(item);
        }
    }

    private Purchase getPurchaseForCompany(
            Long purchaseId,
            Company company) {

        return purchaseRepository
                .findByIdAndCompany(
                        purchaseId,
                        company
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Purchase not found"
                        )
                );
    }

    private String generatePurchaseNumber(
            Company company) {

        long count =
                purchaseRepository
                        .findByCompany(company)
                        .size();

        String purchaseNumber;

        do {

            count++;

            purchaseNumber =
                    String.format(
                            "PUR-%03d",
                            count
                    );

        } while (
                purchaseRepository
                        .existsByCompanyAndPurchaseNumber(
                                company,
                                purchaseNumber
                        )
        );

        return purchaseNumber;
    }

    private String trimOrNull(String value) {

        if (value == null ||
                value.trim().isEmpty()) {

            return null;
        }

        return value.trim();
    }

    private boolean contains(
            String value,
            String keyword) {

        return value != null &&
                value.toLowerCase()
                        .contains(keyword);
    }

    private PurchaseResponse toResponse(
            Purchase purchase) {

        List<PurchaseItemResponse> itemResponses =
                purchase.getItems()
                        .stream()
                        .map(item ->
                                PurchaseItemResponse.builder()
                                        .id(item.getId())
                                        .productId(
                                                item.getProduct().getId()
                                        )
                                        .productName(
                                                item.getProduct().getName()
                                        )
                                        .quantity(
                                                item.getQuantity()
                                        )
                                        .unitPrice(
                                                item.getUnitPrice()
                                        )
                                        .discountAmount(
                                                item.getDiscountAmount()
                                        )
                                        .taxRate(
                                                item.getTaxRate()
                                        )
                                        .taxAmount(
                                                item.getTaxAmount()
                                        )
                                        .totalAmount(
                                                item.getTotalAmount()
                                        )
                                        .build()
                        )
                        .toList();

        return PurchaseResponse.builder()
                .id(purchase.getId())
                .companyId(
                        purchase.getCompany().getId()
                )
                .purchaseNumber(
                        purchase.getPurchaseNumber()
                )
                .vendorId(
                        purchase.getVendor().getId()
                )
                .vendorName(
                        purchase.getVendor().getBusinessName() != null
                                ? purchase.getVendor().getBusinessName()
                                : purchase.getVendor().getName()
                )
                .purchaseDate(
                        purchase.getPurchaseDate()
                )
                .status(
                        purchase.getStatus()
                )
                .paymentStatus(
                        purchase.getPaymentStatus()
                )
                .subtotal(
                        purchase.getSubtotal()
                )
                .discountAmount(
                        purchase.getDiscountAmount()
                )
                .taxAmount(
                        purchase.getTaxAmount()
                )
                .grandTotal(
                        purchase.getGrandTotal()
                )
                .notes(
                        purchase.getNotes()
                )
                .items(itemResponses)
                .createdAt(
                        purchase.getCreatedAt()
                )
                .updatedAt(
                        purchase.getUpdatedAt()
                )
                .build();
    }
    @Transactional
    public PurchaseResponse receivePurchase(
            Long companyId,
            Long purchaseId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Purchase purchase =
                getPurchaseForCompany(
                        purchaseId,
                        company
                );

        if (purchase.getStatus()
                != PurchaseStatus.ORDERED) {

            throw new RuntimeException(
                    "Only ORDERED purchases can be received"
            );
        }

        if (purchase.getItems() == null
                || purchase.getItems().isEmpty()) {

            throw new RuntimeException(
                    "Purchase must contain at least one item"
            );
        }

        /*
         * Increase inventory for every purchase item.
         */
        for (PurchaseItem item : purchase.getItems()) {

            StockIncreaseRequest request =
                    new StockIncreaseRequest();

            request.setQuantity(
                    item.getQuantity()
            );

            request.setReason(
                    "Stock received from purchase"
            );

            request.setReference(
                    purchase.getPurchaseNumber()
            );

            inventoryService.increaseStock(
                    companyId,
                    item.getProduct().getId(),
                    request,
                    authenticatedEmail
            );
        }

        purchase.setStatus(
                PurchaseStatus.RECEIVED
        );

        Purchase savedPurchase =
                purchaseRepository.save(purchase);

        return toResponse(savedPurchase);
    }
}