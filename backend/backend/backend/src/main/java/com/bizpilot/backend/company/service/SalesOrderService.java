package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateSalesOrderRequest;
import com.bizpilot.backend.company.dto.SalesOrderItemRequest;
import com.bizpilot.backend.company.dto.SalesOrderItemResponse;
import com.bizpilot.backend.company.dto.SalesOrderResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.entity.SalesOrderItem;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerRepository;
import com.bizpilot.backend.company.repository.ProductRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import com.bizpilot.backend.company.service.calculation.ItemCalculationResult;
import com.bizpilot.backend.company.service.calculation.OrderCalculationResult;
import com.bizpilot.backend.company.service.calculation.OrderCalculationStrategy;
import com.bizpilot.backend.inventory.dto.StockDecreaseRequest;
import com.bizpilot.backend.inventory.dto.StockIncreaseRequest;
import com.bizpilot.backend.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderCalculationStrategy calculationStrategy;
    private final InventoryService inventoryService;

    // =========================================================
    // AUDIT LOG SERVICE
    // =========================================================

    private final AuditLogService auditLogService;


    // =========================================================
    // CREATE SALES ORDER
    // =========================================================

    @Transactional
    public SalesOrderResponse createOrder(
            Long companyId,
            CreateSalesOrderRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Customer customer =
                customerRepository
                        .findByIdAndCompany(
                                request.getCustomerId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        if (request.getItems() == null ||
                request.getItems().isEmpty()) {

            throw new RuntimeException(
                    "Sales order must contain at least one item"
            );
        }

        List<Product> products = new ArrayList<>();
        List<BigDecimal> unitPrices = new ArrayList<>();

        for (SalesOrderItemRequest itemRequest :
                request.getItems()) {

            Product product =
                    productRepository
                            .findByIdAndCompany(
                                    itemRequest.getProductId(),
                                    company
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Product not found: " +
                                                    itemRequest.getProductId()
                                    )
                            );

            products.add(product);

            if (product.getSellingPrice() == null) {
                throw new RuntimeException(
                        "Product selling price is not configured: " +
                                product.getName()
                );
            }

            unitPrices.add(
                    product.getSellingPrice()
            );
        }

        BigDecimal orderDiscount =
                request.getDiscountAmount() == null
                        ? BigDecimal.ZERO
                        : request.getDiscountAmount();

        if (orderDiscount.compareTo(BigDecimal.ZERO) < 0) {

            throw new RuntimeException(
                    "Order discount cannot be negative"
            );
        }

        OrderCalculationResult calculation =
                calculationStrategy.calculate(
                        request.getItems(),
                        unitPrices,
                        orderDiscount
                );

        SalesOrder order =
                SalesOrder.builder()
                        .company(company)
                        .customer(customer)
                        .orderNumber(
                                generateOrderNumber(company)
                        )
                        .orderDate(
                                request.getOrderDate()
                        )
                        .subtotal(
                                calculation.getSubtotal()
                        )
                        .discountAmount(
                                calculation.getDiscountAmount()
                        )
                        .taxAmount(
                                calculation.getTaxAmount()
                        )
                        .grandTotal(
                                calculation.getGrandTotal()
                        )
                        .status(
                                SalesOrderStatus.DRAFT
                        )
                        .paymentStatus(
                                PaymentStatus.UNPAID
                        )
                        .notes(
                                trimOrNull(
                                        request.getNotes()
                                )
                        )
                        .build();

        List<ItemCalculationResult> itemResults =
                calculation.getItems();

        for (int i = 0;
             i < request.getItems().size();
             i++) {

            SalesOrderItemRequest itemRequest =
                    request.getItems().get(i);

            Product product =
                    products.get(i);

            ItemCalculationResult itemResult =
                    itemResults.get(i);

            SalesOrderItem orderItem =
                    SalesOrderItem.builder()
                            .product(product)
                            .productName(
                                    product.getName()
                            )
                            .quantity(
                                    itemRequest.getQuantity()
                            )
                            .unitPrice(
                                    unitPrices.get(i)
                            )
                            .discountAmount(
                                    itemResult.getDiscountAmount()
                            )
                            .taxRate(
                                    itemRequest.getTaxRate() == null
                                            ? BigDecimal.ZERO
                                            : itemRequest.getTaxRate()
                            )
                            .taxAmount(
                                    itemResult.getTaxAmount()
                            )
                            .totalAmount(
                                    itemResult.getTotalAmount()
                            )
                            .build();

            order.addItem(orderItem);
        }

        SalesOrder savedOrder =
                salesOrderRepository.save(order);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "SALES_ORDER_CREATED",
                "SALES_ORDER",
                savedOrder.getId(),
                "Sales order "
                        + savedOrder.getOrderNumber()
                        + " was created",
                authenticatedEmail
        );


        return toResponse(savedOrder);
    }


    // =========================================================
    // GET SINGLE ORDER
    // =========================================================

    @Transactional(readOnly = true)
    public SalesOrderResponse getOrder(
            Long companyId,
            Long orderId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        SalesOrder order =
                salesOrderRepository
                        .findByIdAndCompany(
                                orderId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Sales order not found"
                                )
                        );

        return toResponse(order);
    }


    // =========================================================
    // GET ALL ORDERS
    // =========================================================

    @Transactional(readOnly = true)
    public List<SalesOrderResponse> getOrders(
            Long companyId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        return salesOrderRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // GET CUSTOMER ORDERS
    // =========================================================

    @Transactional(readOnly = true)
    public List<SalesOrderResponse> getCustomerOrders(
            Long companyId,
            Long customerId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Customer customer =
                customerRepository
                        .findByIdAndCompany(
                                customerId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        return salesOrderRepository
                .findByCompanyAndCustomer(
                        company,
                        customer
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // CONFIRM ORDER
    // =========================================================

    @Transactional
    public SalesOrderResponse confirmOrder(
            Long companyId,
            Long orderId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        SalesOrder order =
                getOrderEntity(
                        company,
                        orderId
                );

        if (order.getStatus()
                != SalesOrderStatus.DRAFT) {

            throw new RuntimeException(
                    "Only DRAFT orders can be confirmed"
            );
        }


        // =====================================================
        // DEDUCT INVENTORY
        // =====================================================

        for (SalesOrderItem item :
                order.getItems()) {

            StockDecreaseRequest request =
                    new StockDecreaseRequest();

            request.setQuantity(
                    BigDecimal.valueOf(
                            item.getQuantity()
                    )
            );

            request.setReason(
                    "Sales order confirmation"
            );

            request.setReference(
                    order.getOrderNumber()
            );

            inventoryService.decreaseStock(
                    companyId,
                    item.getProduct().getId(),
                    request,
                    authenticatedEmail
            );
        }


        order.setStatus(
                SalesOrderStatus.CONFIRMED
        );

        SalesOrder saved =
                salesOrderRepository.save(order);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "SALES_ORDER_CONFIRMED",
                "SALES_ORDER",
                saved.getId(),
                "Sales order "
                        + saved.getOrderNumber()
                        + " was confirmed",
                authenticatedEmail
        );


        return toResponse(saved);
    }


    // =========================================================
    // DELIVER ORDER
    // =========================================================

    @Transactional
    public SalesOrderResponse deliverOrder(
            Long companyId,
            Long orderId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        SalesOrder order =
                getOrderEntity(
                        company,
                        orderId
                );

        if (order.getStatus()
                != SalesOrderStatus.CONFIRMED) {

            throw new RuntimeException(
                    "Only CONFIRMED orders can be delivered"
            );
        }

        order.setStatus(
                SalesOrderStatus.DELIVERED
        );

        SalesOrder saved =
                salesOrderRepository.save(order);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "SALES_ORDER_DELIVERED",
                "SALES_ORDER",
                saved.getId(),
                "Sales order "
                        + saved.getOrderNumber()
                        + " was delivered",
                authenticatedEmail
        );


        return toResponse(saved);
    }


    // =========================================================
    // COMPLETE ORDER
    // =========================================================

    @Transactional
    public SalesOrderResponse completeOrder(
            Long companyId,
            Long orderId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        SalesOrder order =
                getOrderEntity(
                        company,
                        orderId
                );

        if (order.getStatus()
                != SalesOrderStatus.DELIVERED) {

            throw new RuntimeException(
                    "Only DELIVERED orders can be completed"
            );
        }

        order.setStatus(
                SalesOrderStatus.COMPLETED
        );

        SalesOrder saved =
                salesOrderRepository.save(order);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "SALES_ORDER_COMPLETED",
                "SALES_ORDER",
                saved.getId(),
                "Sales order "
                        + saved.getOrderNumber()
                        + " was completed",
                authenticatedEmail
        );


        return toResponse(saved);
    }


    // =========================================================
    // CANCEL ORDER
    // =========================================================

    @Transactional
    public SalesOrderResponse cancelOrder(
            Long companyId,
            Long orderId,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        SalesOrder order =
                getOrderEntity(
                        company,
                        orderId
                );

        SalesOrderStatus currentStatus =
                order.getStatus();

        if (currentStatus ==
                SalesOrderStatus.CANCELLED) {

            throw new RuntimeException(
                    "Sales order is already cancelled"
            );
        }

        if (currentStatus ==
                SalesOrderStatus.DELIVERED ||
                currentStatus ==
                        SalesOrderStatus.COMPLETED) {

            throw new RuntimeException(
                    "Delivered or completed orders cannot be cancelled"
            );
        }


        // =====================================================
        // RESTORE INVENTORY
        // =====================================================

        if (currentStatus ==
                SalesOrderStatus.CONFIRMED) {

            for (SalesOrderItem item :
                    order.getItems()) {

                StockIncreaseRequest request =
                        new StockIncreaseRequest();

                request.setQuantity(
                        BigDecimal.valueOf(
                                item.getQuantity()
                        )
                );

                request.setReason(
                        "Sales order cancellation"
                );

                request.setReference(
                        order.getOrderNumber()
                );

                inventoryService
                        .increaseStockForSaleReturn(
                                companyId,
                                item.getProduct().getId(),
                                request,
                                authenticatedEmail
                        );
            }
        }


        order.setStatus(
                SalesOrderStatus.CANCELLED
        );

        SalesOrder saved =
                salesOrderRepository.save(order);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "SALES_ORDER_CANCELLED",
                "SALES_ORDER",
                saved.getId(),
                "Sales order "
                        + saved.getOrderNumber()
                        + " was cancelled",
                authenticatedEmail
        );


        return toResponse(saved);
    }


    // =========================================================
    // GET ORDER ENTITY
    // =========================================================

    private SalesOrder getOrderEntity(
            Company company,
            Long orderId) {

        return salesOrderRepository
                .findByIdAndCompany(
                        orderId,
                        company
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Sales order not found"
                        )
                );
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
                    "You do not have permission to manage sales orders"
            );
        }
    }


    // =========================================================
    // GENERATE ORDER NUMBER
    // =========================================================

    private String generateOrderNumber(
            Company company) {

        long count =
                salesOrderRepository
                        .findByCompany(company)
                        .size();

        String orderNumber;

        do {

            count++;

            orderNumber =
                    String.format(
                            "SO-%03d",
                            count
                    );

        } while (
                salesOrderRepository
                        .existsByCompanyAndOrderNumber(
                                company,
                                orderNumber
                        )
        );

        return orderNumber;
    }


    // =========================================================
    // TRIM STRING
    // =========================================================

    private String trimOrNull(
            String value) {

        if (value == null ||
                value.trim().isEmpty()) {

            return null;
        }

        return value.trim();
    }


    // =========================================================
    // RESPONSE MAPPER
    // =========================================================

    private SalesOrderResponse toResponse(
            SalesOrder order) {

        List<SalesOrderItemResponse> itemResponses =
                order.getItems()
                        .stream()
                        .map(item ->
                                SalesOrderItemResponse.builder()
                                        .id(item.getId())
                                        .productId(
                                                item.getProduct().getId()
                                        )
                                        .productName(
                                                item.getProductName()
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

        return SalesOrderResponse.builder()
                .id(order.getId())
                .companyId(
                        order.getCompany().getId()
                )
                .orderNumber(
                        order.getOrderNumber()
                )
                .customerId(
                        order.getCustomer().getId()
                )
                .customerName(
                        order.getCustomer().getName()
                )
                .orderDate(
                        order.getOrderDate()
                )
                .subtotal(
                        order.getSubtotal()
                )
                .discountAmount(
                        order.getDiscountAmount()
                )
                .taxAmount(
                        order.getTaxAmount()
                )
                .grandTotal(
                        order.getGrandTotal()
                )
                .status(
                        order.getStatus()
                )
                .paymentStatus(
                        order.getPaymentStatus()
                )
                .notes(
                        order.getNotes()
                )
                .items(itemResponses)
                .createdAt(
                        order.getCreatedAt()
                )
                .updatedAt(
                        order.getUpdatedAt()
                )
                .build();
    }


    // =========================================================
    // UPDATE ORDER
    // =========================================================

    @Transactional
    public SalesOrderResponse updateOrder(
            Long companyId,
            Long orderId,
            CreateSalesOrderRequest request,
            String authenticatedEmail) {

        Company company =
                getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        SalesOrder order =
                getOrderEntity(
                        company,
                        orderId
                );

        // Only DRAFT orders can be modified
        if (order.getStatus()
                != SalesOrderStatus.DRAFT) {

            throw new RuntimeException(
                    "Only DRAFT sales orders can be updated"
            );
        }


        // =====================================================
        // VALIDATE CUSTOMER
        // =====================================================

        Customer customer =
                customerRepository
                        .findByIdAndCompany(
                                request.getCustomerId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );


        if (request.getItems() == null ||
                request.getItems().isEmpty()) {

            throw new RuntimeException(
                    "Sales order must contain at least one item"
            );
        }


        List<Product> products =
                new ArrayList<>();

        List<BigDecimal> unitPrices =
                new ArrayList<>();


        // =====================================================
        // VALIDATE PRODUCTS
        // =====================================================

        for (SalesOrderItemRequest itemRequest :
                request.getItems()) {

            Product product =
                    productRepository
                            .findByIdAndCompany(
                                    itemRequest.getProductId(),
                                    company
                            )
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Product not found: " +
                                                    itemRequest.getProductId()
                                    )
                            );

            if (product.getSellingPrice() == null) {

                throw new RuntimeException(
                        "Product selling price is not configured: " +
                                product.getName()
                );
            }

            products.add(product);

            unitPrices.add(
                    product.getSellingPrice()
            );
        }


        BigDecimal orderDiscount =
                request.getDiscountAmount() == null
                        ? BigDecimal.ZERO
                        : request.getDiscountAmount();


        if (orderDiscount.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new RuntimeException(
                    "Order discount cannot be negative"
            );
        }


        // =====================================================
        // RECALCULATE
        // =====================================================

        OrderCalculationResult calculation =
                calculationStrategy.calculate(
                        request.getItems(),
                        unitPrices,
                        orderDiscount
                );


        // =====================================================
        // UPDATE MAIN ORDER
        // =====================================================

        order.setCustomer(customer);

        order.setOrderDate(
                request.getOrderDate()
        );

        order.setSubtotal(
                calculation.getSubtotal()
        );

        order.setDiscountAmount(
                calculation.getDiscountAmount()
        );

        order.setTaxAmount(
                calculation.getTaxAmount()
        );

        order.setGrandTotal(
                calculation.getGrandTotal()
        );

        order.setNotes(
                trimOrNull(
                        request.getNotes()
                )
        );


        // =====================================================
        // REPLACE EXISTING ITEMS
        // =====================================================

        order.getItems().clear();

        List<ItemCalculationResult> itemResults =
                calculation.getItems();


        for (int i = 0;
             i < request.getItems().size();
             i++) {

            SalesOrderItemRequest itemRequest =
                    request.getItems().get(i);

            Product product =
                    products.get(i);

            ItemCalculationResult itemResult =
                    itemResults.get(i);

            SalesOrderItem orderItem =
                    SalesOrderItem.builder()
                            .product(product)
                            .productName(
                                    product.getName()
                            )
                            .quantity(
                                    itemRequest.getQuantity()
                            )
                            .unitPrice(
                                    unitPrices.get(i)
                            )
                            .discountAmount(
                                    itemResult.getDiscountAmount()
                            )
                            .taxRate(
                                    itemRequest.getTaxRate() == null
                                            ? BigDecimal.ZERO
                                            : itemRequest.getTaxRate()
                            )
                            .taxAmount(
                                    itemResult.getTaxAmount()
                            )
                            .totalAmount(
                                    itemResult.getTotalAmount()
                            )
                            .build();

            order.addItem(orderItem);
        }


        SalesOrder saved =
                salesOrderRepository.save(order);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "SALES_ORDER_UPDATED",
                "SALES_ORDER",
                saved.getId(),
                "Sales order "
                        + saved.getOrderNumber()
                        + " was updated",
                authenticatedEmail
        );


        return toResponse(saved);
    }
    // =========================================================
// GET CURRENT CUSTOMER ORDERS
// =========================================================

    @Transactional(readOnly = true)
    public List<SalesOrderResponse> getMyOrders(
            String authenticatedEmail) {

        // ==========================================
        // FIND USER
        // ==========================================

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        // ==========================================
        // CUSTOMER ACCOUNT CHECK
        // ==========================================

        Customer customer = user.getCustomer();

        if (customer == null) {

            throw new RuntimeException(
                    "Customer account is not linked to a customer"
            );
        }

        // ==========================================
        // FIND COMPANY
        // ==========================================

        Company company = user.getCompany();

        if (company == null) {

            throw new RuntimeException(
                    "Customer is not associated with a company"
            );
        }

        // ==========================================
        // VERIFY ACTIVE MEMBERSHIP
        // ==========================================

        CompanyMembership membership =
                membershipRepository
                        .findByCompanyAndUser(
                                company,
                                user
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Company membership not found"
                                )
                        );

        if (!"ACTIVE".equals(
                membership.getStatus()
        )) {

            throw new RuntimeException(
                    "Your company membership is inactive"
            );
        }

        // ==========================================
        // GET ONLY THIS CUSTOMER'S ORDERS
        // ==========================================

        return salesOrderRepository
                .findByCompanyAndCustomer(
                        company,
                        customer
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }
    @Transactional(readOnly = true)
    public SalesOrderResponse getMyOrder(
            Long orderId,
            String authenticatedEmail
    ) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        Customer customer = user.getCustomer();

        if (customer == null) {
            throw new RuntimeException(
                    "Customer account is not linked to a customer"
            );
        }

        SalesOrder order =
                salesOrderRepository
                        .findByIdAndCustomer(
                                orderId,
                                customer
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                )
                        );

        return toResponse(order);
    }
}