package com.bizpilot.backend.company.service;

import com.bizpilot.backend.company.dto.CreateSupplierPaymentRequest;
import com.bizpilot.backend.company.dto.SupplierPaymentResponse;
import com.bizpilot.backend.company.dto.SupplierPaymentSummaryResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.PurchaseOrder;
import com.bizpilot.backend.company.entity.Supplier;
import com.bizpilot.backend.company.entity.SupplierPayment;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.PurchaseOrderRepository;
import com.bizpilot.backend.company.repository.SupplierPaymentRepository;
import com.bizpilot.backend.company.repository.SupplierRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SupplierPaymentService {


    private final SupplierPaymentRepository supplierPaymentRepository;

    private final SupplierRepository supplierRepository;

    private final PurchaseOrderRepository purchaseOrderRepository;

    private final CompanyRepository companyRepository;


    // ==========================================
    // CREATE PAYMENT
    // ==========================================

    public SupplierPaymentResponse createPayment(
            Long companyId,
            CreateSupplierPaymentRequest request,
            String email
    ) {

        Company company =
                getCompany(companyId);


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


        PurchaseOrder purchaseOrder =
                purchaseOrderRepository
                        .findByIdAndCompany(
                                request.getPurchaseOrderId(),
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Purchase order not found"
                                )
                        );


        // ======================================
        // VERIFY SUPPLIER MATCH
        // ======================================

        if (!purchaseOrder
                .getSupplier()
                .getId()
                .equals(
                        supplier.getId()
                )) {

            throw new RuntimeException(
                    "Supplier does not belong to this purchase order"
            );
        }


        // ======================================
        // DUPLICATE PAYMENT NUMBER
        // ======================================

        if (
                supplierPaymentRepository
                        .existsByCompanyAndPaymentNumber(
                                company,
                                request.getPaymentNumber()
                        )
        ) {

            throw new RuntimeException(
                    "Payment number already exists"
            );
        }


        // ======================================
        // GET EXISTING PAID AMOUNT
        // ======================================

        BigDecimal totalPaid =
                supplierPaymentRepository
                        .findTotalPaidByPurchaseOrder(
                                company,
                                purchaseOrder
                        );


        if (totalPaid == null) {

            totalPaid =
                    BigDecimal.ZERO;

        }


        // ======================================
        // CALCULATE OUTSTANDING
        // ======================================

        BigDecimal outstanding =
                purchaseOrder
                        .getGrandTotal()
                        .subtract(
                                totalPaid
                        );


        // ======================================
        // PAYMENT CANNOT EXCEED OUTSTANDING
        // ======================================

        if (
                request.getAmount()
                        .compareTo(
                                outstanding
                        ) > 0
        ) {

            throw new RuntimeException(
                    "Payment amount cannot exceed outstanding amount"
            );

        }


        // ======================================
        // CREATE PAYMENT
        // ======================================

        SupplierPayment payment =
                SupplierPayment.builder()

                        .company(company)

                        .supplier(supplier)

                        .purchaseOrder(
                                purchaseOrder
                        )

                        .paymentNumber(
                                request
                                        .getPaymentNumber()
                                        .trim()
                        )

                        .paymentDate(
                                request.getPaymentDate()
                        )

                        .amount(
                                request.getAmount()
                        )

                        .paymentMethod(
                                request.getPaymentMethod()
                        )

                        .referenceNumber(
                                request
                                        .getReferenceNumber()
                        )

                        .notes(
                                request.getNotes()
                        )

                        .build();


        SupplierPayment saved =
                supplierPaymentRepository
                        .save(payment);


        return mapToResponse(
                saved
        );
    }


    // ==========================================
    // GET ALL PAYMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupplierPaymentResponse> getPayments(
            Long companyId,
            String email
    ) {

        Company company =
                getCompany(companyId);


        return supplierPaymentRepository
                .findByCompanyOrderByPaymentDateDesc(
                        company
                )
                .stream()
                .map(
                        this::mapToResponse
                )
                .toList();
    }


    // ==========================================
    // GET SUPPLIER PAYMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupplierPaymentResponse> getSupplierPayments(
            Long companyId,
            Long supplierId,
            String email
    ) {

        Company company =
                getCompany(companyId);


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


        return supplierPaymentRepository
                .findByCompanyAndSupplierOrderByPaymentDateDesc(
                        company,
                        supplier
                )
                .stream()
                .map(
                        this::mapToResponse
                )
                .toList();
    }


    // ==========================================
    // GET PURCHASE ORDER PAYMENTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupplierPaymentResponse>
    getPurchaseOrderPayments(
            Long companyId,
            Long purchaseOrderId,
            String email
    ) {

        Company company =
                getCompany(companyId);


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


        return supplierPaymentRepository
                .findByCompanyAndPurchaseOrderOrderByPaymentDateDesc(
                        company,
                        purchaseOrder
                )
                .stream()
                .map(
                        this::mapToResponse
                )
                .toList();
    }


    // ==========================================
    // PURCHASE ORDER PAYMENT SUMMARY
    // ==========================================

    @Transactional(readOnly = true)
    public SupplierPaymentSummaryResponse
    getPaymentSummary(
            Long companyId,
            Long purchaseOrderId,
            String email
    ) {

        Company company =
                getCompany(companyId);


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


        BigDecimal totalPaid =
                supplierPaymentRepository
                        .findTotalPaidByPurchaseOrder(
                                company,
                                purchaseOrder
                        );


        if (totalPaid == null) {

            totalPaid =
                    BigDecimal.ZERO;

        }


        BigDecimal outstanding =
                purchaseOrder
                        .getGrandTotal()
                        .subtract(
                                totalPaid
                        );


        if (
                outstanding
                        .compareTo(
                                BigDecimal.ZERO
                        ) < 0
        ) {

            outstanding =
                    BigDecimal.ZERO;

        }


        return SupplierPaymentSummaryResponse
                .builder()

                .purchaseOrderId(
                        purchaseOrder.getId()
                )

                .purchaseOrderNumber(
                        purchaseOrder
                                .getPurchaseOrderNumber()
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

                .purchaseOrderTotal(
                        purchaseOrder
                                .getGrandTotal()
                )

                .totalPaid(
                        totalPaid
                )

                .outstandingAmount(
                        outstanding
                )

                .fullyPaid(
                        outstanding
                                .compareTo(
                                        BigDecimal.ZERO
                                ) == 0
                )

                .build();
    }


    // ==========================================
    // TOTAL PAID BY COMPANY
    // ==========================================

    @Transactional(readOnly = true)
    public BigDecimal getTotalPaid(
            Long companyId,
            String email
    ) {

        Company company =
                getCompany(companyId);


        BigDecimal total =
                supplierPaymentRepository
                        .findTotalPaidByCompany(
                                company
                        );


        return total == null
                ? BigDecimal.ZERO
                : total;
    }


    // ==========================================
    // COMPANY
    // ==========================================

    private Company getCompany(
            Long companyId
    ) {

        return companyRepository
                .findById(companyId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Company not found"
                        )
                );
    }


    // ==========================================
    // MAP RESPONSE
    // ==========================================

    private SupplierPaymentResponse
    mapToResponse(
            SupplierPayment payment
    ) {

        PurchaseOrder purchaseOrder =
                payment.getPurchaseOrder();


        BigDecimal totalPaid =
                supplierPaymentRepository
                        .findTotalPaidByPurchaseOrder(
                                payment.getCompany(),
                                purchaseOrder
                        );


        if (totalPaid == null) {

            totalPaid =
                    BigDecimal.ZERO;

        }


        BigDecimal outstanding =
                purchaseOrder
                        .getGrandTotal()
                        .subtract(
                                totalPaid
                        );


        if (
                outstanding
                        .compareTo(
                                BigDecimal.ZERO
                        ) < 0
        ) {

            outstanding =
                    BigDecimal.ZERO;

        }


        return SupplierPaymentResponse
                .builder()

                .id(
                        payment.getId()
                )

                .companyId(
                        payment
                                .getCompany()
                                .getId()
                )

                .supplierId(
                        payment
                                .getSupplier()
                                .getId()
                )

                .supplierName(
                        payment
                                .getSupplier()
                                .getName()
                )

                .purchaseOrderId(
                        purchaseOrder.getId()
                )

                .purchaseOrderNumber(
                        purchaseOrder
                                .getPurchaseOrderNumber()
                )

                .purchaseOrderTotal(
                        purchaseOrder
                                .getGrandTotal()
                )

                .totalPaid(
                        totalPaid
                )

                .outstandingAmount(
                        outstanding
                )

                .paymentNumber(
                        payment
                                .getPaymentNumber()
                )

                .paymentDate(
                        payment
                                .getPaymentDate()
                )

                .amount(
                        payment.getAmount()
                )

                .paymentMethod(
                        payment
                                .getPaymentMethod()
                )

                .referenceNumber(
                        payment
                                .getReferenceNumber()
                )

                .notes(
                        payment.getNotes()
                )

                .createdAt(
                        payment
                                .getCreatedAt()
                )

                .updatedAt(
                        payment
                                .getUpdatedAt()
                )

                .build();
    }
}