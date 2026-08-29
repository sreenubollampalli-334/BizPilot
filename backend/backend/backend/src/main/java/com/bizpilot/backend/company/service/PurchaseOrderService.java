package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreatePurchaseOrderRequest;
import com.bizpilot.backend.company.dto.PurchaseOrderItemRequest;
import com.bizpilot.backend.company.dto.PurchaseOrderItemResponse;
import com.bizpilot.backend.company.dto.PurchaseOrderResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.entity.PurchaseOrder;
import com.bizpilot.backend.company.entity.PurchaseOrderItem;
import com.bizpilot.backend.company.entity.Supplier;
import com.bizpilot.backend.company.enums.PurchaseOrderStatus;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import com.bizpilot.backend.company.repository.PurchaseOrderItemRepository;
import com.bizpilot.backend.company.repository.PurchaseOrderRepository;
import com.bizpilot.backend.company.repository.SupplierRepository;
import com.bizpilot.backend.inventory.entity.StockMovement;
import com.bizpilot.backend.inventory.enums.StockMovementType;
import com.bizpilot.backend.inventory.repository.StockMovementRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;

    private final PurchaseOrderItemRepository purchaseOrderItemRepository;

    private final SupplierRepository supplierRepository;

    private final ProductRepository productRepository;

    private final CompanyRepository companyRepository;

    private final StockMovementRepository stockMovementRepository;

    private final UserRepository userRepository;


    // =====================================================
    // CREATE PURCHASE ORDER
    // =====================================================

    public PurchaseOrderResponse createPurchaseOrder(
            Long companyId,
            CreatePurchaseOrderRequest request,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        Supplier supplier =
                supplierRepository
                        .findByIdAndCompany(
                                request.getSupplierId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Supplier not found"
                                )
                        );


        if (
                supplier.getStatus() !=
                        com.bizpilot.backend.company.enums.SupplierStatus.ACTIVE
        ) {

            throw new RuntimeException(
                    "Cannot create purchase order for an inactive supplier"
            );
        }


        String orderNumber =
                generatePurchaseOrderNumber(
                        company
                );


        PurchaseOrder purchaseOrder =
                PurchaseOrder.builder()
                        .company(company)
                        .supplier(supplier)
                        .purchaseOrderNumber(
                                orderNumber
                        )
                        .orderDate(
                                request.getOrderDate()
                        )
                        .expectedDeliveryDate(
                                request.getExpectedDeliveryDate()
                        )
                        .discountAmount(
                                money(
                                        request.getDiscountAmount()
                                )
                        )
                        .taxAmount(
                                money(
                                        request.getTaxAmount()
                                )
                        )
                        .notes(
                                normalize(
                                        request.getNotes()
                                )
                        )
                        .status(
                                PurchaseOrderStatus.DRAFT
                        )
                        .build();


        BigDecimal subtotal =
                BigDecimal.ZERO;


        for (
                PurchaseOrderItemRequest itemRequest
                : request.getItems()
        ) {

            Product product =
                    productRepository
                            .findById(
                                    itemRequest.getProductId()
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Product not found: "
                                                    + itemRequest
                                                    .getProductId()
                                    )
                            );


            // Make sure product belongs to
            // this company.

            if (
                    !product.getCompany()
                            .getId()
                            .equals(companyId)
            ) {

                throw new RuntimeException(
                        "Product does not belong to this company"
                );
            }


            BigDecimal quantity =
                    positive(
                            itemRequest.getQuantity()
                    );


            BigDecimal unitPrice =
                    money(
                            itemRequest.getUnitPrice()
                    );


            BigDecimal discount =
                    money(
                            itemRequest.getDiscountAmount()
                    );


            BigDecimal tax =
                    money(
                            itemRequest.getTaxAmount()
                    );


            BigDecimal baseAmount =
                    quantity.multiply(
                            unitPrice
                    );


            BigDecimal lineTotal =
                    baseAmount
                            .subtract(discount)
                            .add(tax);


            if (
                    lineTotal.compareTo(
                            BigDecimal.ZERO
                    ) < 0
            ) {

                throw new RuntimeException(
                        "Purchase item total cannot be negative"
                );
            }


            PurchaseOrderItem item =
                    PurchaseOrderItem.builder()
                            .product(product)
                            .quantity(quantity)
                            .unitPrice(unitPrice)
                            .discountAmount(discount)
                            .taxAmount(tax)
                            .lineTotal(
                                    money(lineTotal)
                            )
                            .build();


            purchaseOrder.addItem(item);


            subtotal =
                    subtotal.add(
                            baseAmount
                    );
        }


        BigDecimal discount =
                money(
                        request.getDiscountAmount()
                );


        BigDecimal tax =
                money(
                        request.getTaxAmount()
                );


        BigDecimal grandTotal =
                subtotal
                        .subtract(discount)
                        .add(tax);


        if (
                grandTotal.compareTo(
                        BigDecimal.ZERO
                ) < 0
        ) {

            throw new RuntimeException(
                    "Purchase order total cannot be negative"
            );
        }


        purchaseOrder.setSubtotal(
                money(subtotal)
        );


        purchaseOrder.setDiscountAmount(
                discount
        );


        purchaseOrder.setTaxAmount(
                tax
        );


        purchaseOrder.setGrandTotal(
                money(grandTotal)
        );


        PurchaseOrder saved =
                purchaseOrderRepository.save(
                        purchaseOrder
                );


        return toResponse(saved);
    }


    // =====================================================
    // GET ALL PURCHASE ORDERS
    // =====================================================

    @Transactional
    public List<PurchaseOrderResponse> getPurchaseOrders(
            Long companyId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        return purchaseOrderRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =====================================================
    // GET SINGLE PURCHASE ORDER
    // =====================================================

    @Transactional
    public PurchaseOrderResponse getPurchaseOrder(
            Long companyId,
            Long purchaseOrderId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        PurchaseOrder purchaseOrder =
                purchaseOrderRepository
                        .findByIdAndCompany(
                                purchaseOrderId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Purchase order not found"
                                )
                        );


        return toResponse(
                purchaseOrder
        );
    }


    // =====================================================
    // GET BY SUPPLIER
    // =====================================================

    @Transactional
    public List<PurchaseOrderResponse> getSupplierPurchaseOrders(
            Long companyId,
            Long supplierId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        Supplier supplier =
                supplierRepository
                        .findByIdAndCompany(
                                supplierId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Supplier not found"
                                )
                        );


        return purchaseOrderRepository
                .findByCompanyAndSupplier(
                        company,
                        supplier
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =====================================================
    // GET BY STATUS
    // =====================================================

    @Transactional
    public List<PurchaseOrderResponse> getByStatus(
            Long companyId,
            PurchaseOrderStatus status,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        return purchaseOrderRepository
                .findByCompanyAndStatus(
                        company,
                        status
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =====================================================
    // CONFIRM PURCHASE ORDER
    // =====================================================

    public PurchaseOrderResponse confirmPurchaseOrder(
            Long companyId,
            Long purchaseOrderId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        PurchaseOrder purchaseOrder =
                findPurchaseOrder(
                        company,
                        purchaseOrderId
                );


        if (
                purchaseOrder.getStatus() !=
                        PurchaseOrderStatus.DRAFT
        ) {

            throw new RuntimeException(
                    "Only draft purchase orders can be confirmed"
            );
        }


        if (
                purchaseOrder.getItems() == null ||
                        purchaseOrder.getItems().isEmpty()
        ) {

            throw new RuntimeException(
                    "Purchase order must contain at least one item"
            );
        }


        purchaseOrder.setStatus(
                PurchaseOrderStatus.CONFIRMED
        );


        return toResponse(
                purchaseOrderRepository.save(
                        purchaseOrder
                )
        );
    }


    // =====================================================
    // RECEIVE PURCHASE ORDER
    // =====================================================

    public PurchaseOrderResponse receivePurchaseOrder(
            Long companyId,
            Long purchaseOrderId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        PurchaseOrder purchaseOrder =
                findPurchaseOrder(
                        company,
                        purchaseOrderId
                );


        if (
                purchaseOrder.getStatus() ==
                        PurchaseOrderStatus.RECEIVED
        ) {

            throw new RuntimeException(
                    "Purchase order has already been received"
            );
        }


        if (
                purchaseOrder.getStatus() !=
                        PurchaseOrderStatus.CONFIRMED
        ) {

            throw new RuntimeException(
                    "Only confirmed purchase orders can be received"
            );
        }


        if (
                purchaseOrder.getItems() == null ||
                        purchaseOrder.getItems().isEmpty()
        ) {

            throw new RuntimeException(
                    "Purchase order has no items"
            );
        }


        for (
                PurchaseOrderItem item
                : purchaseOrder.getItems()
        ) {

            Product product =
                    item.getProduct();


            if (product == null) {

                throw new RuntimeException(
                        "Purchase order contains an invalid product"
                );
            }


            BigDecimal previousStock =
                    product.getCurrentStock();


            if (previousStock == null) {

                previousStock =
                        BigDecimal.ZERO;
            }


            BigDecimal quantity =
                    item.getQuantity();


            if (
                    quantity == null ||
                            quantity.compareTo(
                                    BigDecimal.ZERO
                            ) <= 0
            ) {

                throw new RuntimeException(
                        "Purchase quantity must be greater than zero"
                );
            }


            BigDecimal newStock =
                    previousStock.add(
                            quantity
                    );


            product.setCurrentStock(
                    newStock
            );


            productRepository.save(
                    product
            );


            StockMovement movement =
                    StockMovement.builder()
                            .company(company)
                            .product(product)
                            .movementType(
                                    StockMovementType.PURCHASE
                            )
                            .quantity(quantity)
                            .previousStock(
                                    previousStock
                            )
                            .newStock(
                                    newStock
                            )
                            .reason(
                                    "Purchase order received"
                            )
                            .reference(
                                    purchaseOrder
                                            .getPurchaseOrderNumber()
                            )
                            .build();


            stockMovementRepository.save(
                    movement
            );
        }


        purchaseOrder.setStatus(
                PurchaseOrderStatus.RECEIVED
        );


        PurchaseOrder saved =
                purchaseOrderRepository.save(
                        purchaseOrder
                );


        return toResponse(saved);
    }


    // =====================================================
    // CANCEL PURCHASE ORDER
    // =====================================================

    public PurchaseOrderResponse cancelPurchaseOrder(
            Long companyId,
            Long purchaseOrderId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        PurchaseOrder purchaseOrder =
                findPurchaseOrder(
                        company,
                        purchaseOrderId
                );


        if (
                purchaseOrder.getStatus() ==
                        PurchaseOrderStatus.RECEIVED
        ) {

            throw new RuntimeException(
                    "A received purchase order cannot be cancelled"
            );
        }


        if (
                purchaseOrder.getStatus() ==
                        PurchaseOrderStatus.CANCELLED
        ) {

            throw new RuntimeException(
                    "Purchase order is already cancelled"
            );
        }


        purchaseOrder.setStatus(
                PurchaseOrderStatus.CANCELLED
        );


        return toResponse(
                purchaseOrderRepository.save(
                        purchaseOrder
                )
        );
    }


    // =====================================================
    // FIND PURCHASE ORDER
    // =====================================================

    private PurchaseOrder findPurchaseOrder(
            Company company,
            Long purchaseOrderId
    ) {

        return purchaseOrderRepository
                .findByIdAndCompany(
                        purchaseOrderId,
                        company
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Purchase order not found"
                        )
                );
    }


    // =====================================================
    // COMPANY ACCESS
    // =====================================================

    private Company getCompanyForUser(
            Long companyId,
            String email
    ) {

        userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        )
                );


        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }


    // =====================================================
    // GENERATE PURCHASE ORDER NUMBER
    // =====================================================

    private String generatePurchaseOrderNumber(
            Company company
    ) {

        int number = 1;

        String orderNumber;

        do {

            orderNumber =
                    String.format(
                            "PO-%04d",
                            number
                    );

            number++;

        } while (
                purchaseOrderRepository
                        .existsByCompanyAndPurchaseOrderNumber(
                                company,
                                orderNumber
                        )
        );


        return orderNumber;
    }


    // =====================================================
    // RESPONSE MAPPER
    // =====================================================

    private PurchaseOrderResponse toResponse(
            PurchaseOrder purchaseOrder
    ) {

        List<PurchaseOrderItemResponse> items =
                purchaseOrder
                        .getItems()
                        .stream()
                        .map(this::toItemResponse)
                        .toList();


        return PurchaseOrderResponse
                .builder()
                .id(
                        purchaseOrder.getId()
                )
                .companyId(
                        purchaseOrder
                                .getCompany()
                                .getId()
                )
                .supplierId(
                        purchaseOrder
                                .getSupplier()
                                .getId()
                )
                .supplierName(
                        purchaseOrder
                                .getSupplier()
                                .getName()
                )
                .supplierEmail(
                        purchaseOrder
                                .getSupplier()
                                .getEmail()
                )
                .purchaseOrderNumber(
                        purchaseOrder
                                .getPurchaseOrderNumber()
                )
                .orderDate(
                        purchaseOrder.getOrderDate()
                )
                .expectedDeliveryDate(
                        purchaseOrder
                                .getExpectedDeliveryDate()
                )
                .subtotal(
                        purchaseOrder.getSubtotal()
                )
                .discountAmount(
                        purchaseOrder
                                .getDiscountAmount()
                )
                .taxAmount(
                        purchaseOrder.getTaxAmount()
                )
                .grandTotal(
                        purchaseOrder.getGrandTotal()
                )
                .status(
                        purchaseOrder.getStatus()
                )
                .notes(
                        purchaseOrder.getNotes()
                )
                .items(items)
                .createdAt(
                        purchaseOrder.getCreatedAt()
                )
                .updatedAt(
                        purchaseOrder.getUpdatedAt()
                )
                .build();
    }


    // =====================================================
    // ITEM RESPONSE
    // =====================================================

    private PurchaseOrderItemResponse toItemResponse(
            PurchaseOrderItem item
    ) {

        Product product =
                item.getProduct();


        return PurchaseOrderItemResponse
                .builder()
                .id(item.getId())
                .productId(
                        product.getId()
                )
                .productName(
                        product.getName()
                )
                .sku(
                        product.getSku()
                )
                .unit(
                        product.getUnit()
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
                .taxAmount(
                        item.getTaxAmount()
                )
                .lineTotal(
                        item.getLineTotal()
                )
                .build();
    }


    // =====================================================
    // MONEY
    // =====================================================

    private BigDecimal money(
            BigDecimal value
    ) {

        if (value == null) {

            return BigDecimal.ZERO
                    .setScale(
                            2,
                            RoundingMode.HALF_UP
                    );
        }


        return value.setScale(
                2,
                RoundingMode.HALF_UP
        );
    }


    // =====================================================
    // POSITIVE
    // =====================================================

    private BigDecimal positive(
            BigDecimal value
    ) {

        if (
                value == null ||
                        value.compareTo(
                                BigDecimal.ZERO
                        ) <= 0
        ) {

            throw new RuntimeException(
                    "Quantity must be greater than zero"
            );
        }


        return value;
    }


    // =====================================================
    // NORMALIZE
    // =====================================================

    private String normalize(
            String value
    ) {

        if (
                value == null ||
                        value.isBlank()
        ) {

            return null;
        }


        return value.trim();
    }
}