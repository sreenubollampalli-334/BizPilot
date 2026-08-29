package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateVendorRequest;
import com.bizpilot.backend.company.dto.UpdateVendorRequest;
import com.bizpilot.backend.company.dto.VendorResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Vendor;
import com.bizpilot.backend.company.enums.VendorStatus;
import com.bizpilot.backend.company.enums.VendorType;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VendorService {

    private final VendorRepository vendorRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;

    @Transactional
    public VendorResponse createVendor(
            Long companyId,
            CreateVendorRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        String vendorCode =
                generateVendorCode(company);

        Vendor vendor = Vendor.builder()
                .company(company)
                .vendorCode(vendorCode)
                .name(request.getName().trim())
                .businessName(
                        trimOrNull(request.getBusinessName())
                )
                .email(
                        trimOrNull(request.getEmail())
                )
                .phone(
                        trimOrNull(request.getPhone())
                )
                .alternatePhone(
                        trimOrNull(request.getAlternatePhone())
                )
                .address(
                        trimOrNull(request.getAddress())
                )
                .city(
                        trimOrNull(request.getCity())
                )
                .state(
                        trimOrNull(request.getState())
                )
                .postalCode(
                        trimOrNull(request.getPostalCode())
                )
                .country(
                        trimOrNull(request.getCountry())
                )
                .gstin(
                        normalizeGstin(request.getGstin())
                )
                .vendorType(
                        request.getVendorType()
                )
                .status(
                        VendorStatus.ACTIVE
                )
                .build();

        Vendor savedVendor =
                vendorRepository.save(vendor);

        return toResponse(savedVendor);
    }

    @Transactional(readOnly = true)
    public List<VendorResponse> getVendors(
            Long companyId,
            String authenticatedEmail,
            String search,
            VendorStatus status,
            VendorType vendorType) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        List<Vendor> vendors;

        if (status != null) {

            vendors =
                    vendorRepository
                            .findByCompanyAndStatus(
                                    company,
                                    status
                            );

        } else if (vendorType != null) {

            vendors =
                    vendorRepository
                            .findByCompanyAndVendorType(
                                    company,
                                    vendorType
                            );

        } else {

            vendors =
                    vendorRepository
                            .findByCompany(company);
        }

        if (search == null ||
                search.trim().isEmpty()) {

            return vendors.stream()
                    .map(this::toResponse)
                    .toList();
        }

        String keyword =
                search.trim().toLowerCase();

        return vendors.stream()
                .filter(vendor ->
                        contains(
                                vendor.getVendorCode(),
                                keyword
                        )
                                ||
                                contains(
                                        vendor.getName(),
                                        keyword
                                )
                                ||
                                contains(
                                        vendor.getBusinessName(),
                                        keyword
                                )
                                ||
                                contains(
                                        vendor.getEmail(),
                                        keyword
                                )
                                ||
                                contains(
                                        vendor.getPhone(),
                                        keyword
                                )
                )
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public VendorResponse getVendor(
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

        return toResponse(vendor);
    }

    @Transactional
    public VendorResponse updateVendor(
            Long companyId,
            Long vendorId,
            UpdateVendorRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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

        vendor.setName(
                request.getName().trim()
        );

        vendor.setBusinessName(
                trimOrNull(
                        request.getBusinessName()
                )
        );

        vendor.setEmail(
                trimOrNull(
                        request.getEmail()
                )
        );

        vendor.setPhone(
                trimOrNull(
                        request.getPhone()
                )
        );

        vendor.setAlternatePhone(
                trimOrNull(
                        request.getAlternatePhone()
                )
        );

        vendor.setAddress(
                trimOrNull(
                        request.getAddress()
                )
        );

        vendor.setCity(
                trimOrNull(
                        request.getCity()
                )
        );

        vendor.setState(
                trimOrNull(
                        request.getState()
                )
        );

        vendor.setPostalCode(
                trimOrNull(
                        request.getPostalCode()
                )
        );

        vendor.setCountry(
                trimOrNull(
                        request.getCountry()
                )
        );

        vendor.setGstin(
                normalizeGstin(
                        request.getGstin()
                )
        );

        vendor.setVendorType(
                request.getVendorType()
        );

        Vendor updatedVendor =
                vendorRepository.save(vendor);

        return toResponse(updatedVendor);
    }

    @Transactional
    public VendorResponse deactivateVendor(
            Long companyId,
            Long vendorId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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
                == VendorStatus.INACTIVE) {

            throw new RuntimeException(
                    "Vendor is already inactive"
            );
        }

        vendor.setStatus(
                VendorStatus.INACTIVE
        );

        return toResponse(
                vendorRepository.save(vendor)
        );
    }

    @Transactional
    public VendorResponse reactivateVendor(
            Long companyId,
            Long vendorId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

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
                == VendorStatus.ACTIVE) {

            throw new RuntimeException(
                    "Vendor is already active"
            );
        }

        vendor.setStatus(
                VendorStatus.ACTIVE
        );

        return toResponse(
                vendorRepository.save(vendor)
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
                    "You do not have permission to manage vendors"
            );
        }
    }

    private String generateVendorCode(
            Company company) {

        long count =
                vendorRepository
                        .findByCompany(company)
                        .size();

        String vendorCode;

        do {

            count++;

            vendorCode =
                    String.format(
                            "VEN-%03d",
                            count
                    );

        } while (
                vendorRepository
                        .existsByCompanyAndVendorCode(
                                company,
                                vendorCode
                        )
        );

        return vendorCode;
    }

    private String trimOrNull(String value) {

        if (value == null ||
                value.trim().isEmpty()) {

            return null;
        }

        return value.trim();
    }

    private String normalizeGstin(String gstin) {

        if (gstin == null ||
                gstin.trim().isEmpty()) {

            return null;
        }

        return gstin.trim().toUpperCase();
    }

    private boolean contains(
            String value,
            String keyword) {

        return value != null &&
                value.toLowerCase()
                        .contains(keyword);
    }

    private VendorResponse toResponse(
            Vendor vendor) {

        return VendorResponse.builder()
                .id(vendor.getId())
                .companyId(
                        vendor.getCompany().getId()
                )
                .vendorCode(
                        vendor.getVendorCode()
                )
                .name(
                        vendor.getName()
                )
                .businessName(
                        vendor.getBusinessName()
                )
                .email(
                        vendor.getEmail()
                )
                .phone(
                        vendor.getPhone()
                )
                .alternatePhone(
                        vendor.getAlternatePhone()
                )
                .address(
                        vendor.getAddress()
                )
                .city(
                        vendor.getCity()
                )
                .state(
                        vendor.getState()
                )
                .postalCode(
                        vendor.getPostalCode()
                )
                .country(
                        vendor.getCountry()
                )
                .gstin(
                        vendor.getGstin()
                )
                .vendorType(
                        vendor.getVendorType()
                )
                .status(
                        vendor.getStatus()
                )
                .createdAt(
                        vendor.getCreatedAt()
                )
                .updatedAt(
                        vendor.getUpdatedAt()
                )
                .build();
    }
}