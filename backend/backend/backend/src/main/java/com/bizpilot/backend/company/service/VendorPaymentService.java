package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateVendorPaymentRequest;
import com.bizpilot.backend.company.dto.PaymentSummaryResponse;
import com.bizpilot.backend.company.dto.VendorPaymentHistoryResponse;
import com.bizpilot.backend.company.dto.VendorPaymentResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Purchase;
import com.bizpilot.backend.company.entity.Vendor;
import com.bizpilot.backend.company.entity.VendorPayment;
import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.PurchaseStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.PurchaseRepository;
import com.bizpilot.backend.company.repository.VendorPaymentRepository;
import com.bizpilot.backend.company.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VendorPaymentService {

    private final VendorPaymentRepository vendorPaymentRepository;
    private final PurchaseRepository purchaseRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;

    @Transactional
    public VendorPaymentResponse createPayment(
            Long companyId,
            Long purchaseId,
            CreateVendorPaymentRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        Purchase purchase =
                purchaseRepository
                        .findByIdAndCompany(
                                purchaseId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Purchase not found"
                                )
                        );

        if (purchase.getStatus()
                != PurchaseStatus.RECEIVED) {

            throw new RuntimeException(
                    "Payments can only be recorded for RECEIVED purchases"
            );
        }

        Vendor vendor = purchase.getVendor();

        if (vendor == null) {
            throw new RuntimeException(
                    "Purchase vendor not found"
            );
        }

        if (vendor.getCompany() == null ||
                !vendor.getCompany()
                        .getId()
                        .equals(company.getId())) {

            throw new RuntimeException(
                    "Vendor does not belong to this company"
            );
        }

        BigDecimal totalPaid =
                vendorPaymentRepository
                        .getTotalPaidForPurchase(
                                company,
                                purchase
                        );

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal grandTotal =
                purchase.getGrandTotal();

        BigDecimal outstanding =
                grandTotal.subtract(totalPaid);

        if (request.getAmount()
                .compareTo(BigDecimal.ZERO) <= 0) {

            throw new RuntimeException(
                    "Payment amount must be greater than zero"
            );
        }

        if (request.getAmount()
                .compareTo(outstanding) > 0) {

            throw new RuntimeException(
                    "Payment amount exceeds outstanding amount. " +
                            "Outstanding amount: " +
                            outstanding
            );
        }

        VendorPayment payment =
                VendorPayment.builder()
                        .company(company)
                        .vendor(vendor)
                        .purchase(purchase)
                        .paymentNumber(
                                generatePaymentNumber(company)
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
                                trimOrNull(
                                        request.getReferenceNumber()
                                )
                        )
                        .notes(
                                trimOrNull(
                                        request.getNotes()
                                )
                        )
                        .build();

        VendorPayment savedPayment =
                vendorPaymentRepository.save(payment);

        BigDecimal newTotalPaid =
                totalPaid.add(
                        request.getAmount()
                );

        PaymentStatus newStatus =
                calculatePaymentStatus(
                        newTotalPaid,
                        grandTotal
                );

        purchase.setPaymentStatus(newStatus);

        purchaseRepository.save(purchase);

        return toResponse(savedPayment);
    }

    @Transactional(readOnly = true)
    public VendorPaymentResponse getPayment(
            Long companyId,
            Long paymentId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        VendorPayment payment =
                vendorPaymentRepository
                        .findByIdAndCompany(
                                paymentId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Payment not found"
                                )
                        );

        return toResponse(payment);
    }

    @Transactional(readOnly = true)
    public List<VendorPaymentResponse> getPurchasePayments(
            Long companyId,
            Long purchaseId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Purchase purchase =
                purchaseRepository
                        .findByIdAndCompany(
                                purchaseId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Purchase not found"
                                )
                        );

        return vendorPaymentRepository
                .findByCompanyAndPurchase(
                        company,
                        purchase
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PaymentSummaryResponse getPaymentSummary(
            Long companyId,
            Long purchaseId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        Purchase purchase =
                purchaseRepository
                        .findByIdAndCompany(
                                purchaseId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Purchase not found"
                                )
                        );

        BigDecimal totalPaid =
                vendorPaymentRepository
                        .getTotalPaidForPurchase(
                                company,
                                purchase
                        );

        if (totalPaid == null) {
            totalPaid = BigDecimal.ZERO;
        }

        BigDecimal outstanding =
                purchase.getGrandTotal()
                        .subtract(totalPaid);

        PaymentStatus status =
                calculatePaymentStatus(
                        totalPaid,
                        purchase.getGrandTotal()
                );

        return PaymentSummaryResponse.builder()
                .purchaseId(purchase.getId())
                .purchaseNumber(
                        purchase.getPurchaseNumber()
                )
                .grandTotal(
                        purchase.getGrandTotal()
                )
                .totalPaid(totalPaid)
                .outstandingAmount(outstanding)
                .paymentStatus(status)
                .build();
    }

    @Transactional(readOnly = true)
    public List<VendorPaymentHistoryResponse> getVendorPaymentHistory(
            Long companyId,
            Long vendorId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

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

        return vendorPaymentRepository
                .findByCompanyAndVendor(
                        company,
                        vendor
                )
                .stream()
                .map(this::toHistoryResponse)
                .toList();
    }

    private PaymentStatus calculatePaymentStatus(
            BigDecimal totalPaid,
            BigDecimal grandTotal) {

        if (totalPaid.compareTo(BigDecimal.ZERO) == 0) {
            return PaymentStatus.UNPAID;
        }

        if (totalPaid.compareTo(grandTotal) < 0) {
            return PaymentStatus.PARTIALLY_PAID;
        }

        if (totalPaid.compareTo(grandTotal) == 0) {
            return PaymentStatus.PAID;
        }

        throw new RuntimeException(
                "Total payment cannot exceed purchase total"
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
                    "You do not have permission to manage payments"
            );
        }
    }

    private String generatePaymentNumber(
            Company company) {

        long count =
                vendorPaymentRepository
                        .findByCompany(company)
                        .size();

        String paymentNumber;

        do {

            count++;

            paymentNumber =
                    String.format(
                            "PAY-%03d",
                            count
                    );

        } while (
                vendorPaymentRepository
                        .existsByCompanyAndPaymentNumber(
                                company,
                                paymentNumber
                        )
        );

        return paymentNumber;
    }

    private String trimOrNull(String value) {

        if (value == null ||
                value.trim().isEmpty()) {

            return null;
        }

        return value.trim();
    }

    private VendorPaymentResponse toResponse(
            VendorPayment payment) {

        return VendorPaymentResponse.builder()
                .id(payment.getId())
                .companyId(
                        payment.getCompany().getId()
                )
                .paymentNumber(
                        payment.getPaymentNumber()
                )
                .purchaseId(
                        payment.getPurchase().getId()
                )
                .purchaseNumber(
                        payment.getPurchase()
                                .getPurchaseNumber()
                )
                .vendorId(
                        payment.getVendor().getId()
                )
                .vendorName(
                        payment.getVendor()
                                .getBusinessName() != null
                                ? payment.getVendor()
                                .getBusinessName()
                                : payment.getVendor()
                                .getName()
                )
                .amount(
                        payment.getAmount()
                )
                .paymentDate(
                        payment.getPaymentDate()
                )
                .paymentMethod(
                        payment.getPaymentMethod()
                )
                .referenceNumber(
                        payment.getReferenceNumber()
                )
                .notes(
                        payment.getNotes()
                )
                .createdAt(
                        payment.getCreatedAt()
                )
                .updatedAt(
                        payment.getUpdatedAt()
                )
                .build();
    }

    private VendorPaymentHistoryResponse toHistoryResponse(
            VendorPayment payment) {

        return VendorPaymentHistoryResponse.builder()
                .paymentId(payment.getId())
                .paymentNumber(
                        payment.getPaymentNumber()
                )
                .purchaseId(
                        payment.getPurchase().getId()
                )
                .purchaseNumber(
                        payment.getPurchase()
                                .getPurchaseNumber()
                )
                .amount(
                        payment.getAmount()
                )
                .paymentDate(
                        payment.getPaymentDate()
                )
                .paymentMethod(
                        payment.getPaymentMethod()
                )
                .referenceNumber(
                        payment.getReferenceNumber()
                )
                .build();
    }
}