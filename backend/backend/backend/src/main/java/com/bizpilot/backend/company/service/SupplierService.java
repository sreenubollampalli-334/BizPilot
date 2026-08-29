package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.CreateSupplierRequest;
import com.bizpilot.backend.company.dto.SupplierResponse;
import com.bizpilot.backend.company.dto.UpdateSupplierRequest;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Supplier;
import com.bizpilot.backend.company.enums.SupplierStatus;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SupplierService {

    private final SupplierRepository supplierRepository;

    private final CompanyRepository companyRepository;

    private final UserRepository userRepository;


    // ==========================================
    // CREATE
    // ==========================================

    public SupplierResponse createSupplier(
            Long companyId,
            CreateSupplierRequest request,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        String supplierEmail =
                normalize(
                        request.getEmail()
                );


        if (
                supplierEmail != null &&
                        supplierRepository
                                .existsByCompanyAndEmail(
                                        company,
                                        supplierEmail
                                )
        ) {

            throw new RuntimeException(
                    "Supplier with this email already exists"
            );
        }


        Supplier supplier =
                Supplier.builder()
                        .company(company)
                        .name(
                                request.getName()
                                        .trim()
                        )
                        .email(supplierEmail)
                        .phone(
                                normalize(
                                        request.getPhone()
                                )
                        )
                        .address(
                                normalize(
                                        request.getAddress()
                                )
                        )
                        .city(
                                normalize(
                                        request.getCity()
                                )
                        )
                        .state(
                                normalize(
                                        request.getState()
                                )
                        )
                        .postalCode(
                                normalize(
                                        request.getPostalCode()
                                )
                        )
                        .country(
                                normalize(
                                        request.getCountry()
                                )
                        )
                        .contactPerson(
                                normalize(
                                        request.getContactPerson()
                                )
                        )
                        .taxNumber(
                                normalize(
                                        request.getTaxNumber()
                                )
                        )
                        .paymentTerms(
                                normalize(
                                        request.getPaymentTerms()
                                )
                        )
                        .status(
                                SupplierStatus.ACTIVE
                        )
                        .build();


        Supplier saved =
                supplierRepository.save(
                        supplier
                );


        return toResponse(saved);
    }


    // ==========================================
    // GET ALL
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupplierResponse> getSuppliers(
            Long companyId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        return supplierRepository
                .findByCompany(company)
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // ==========================================
    // GET ACTIVE
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupplierResponse> getActiveSuppliers(
            Long companyId,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        return supplierRepository
                .findByCompanyAndStatus(
                        company,
                        SupplierStatus.ACTIVE
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // ==========================================
    // GET SINGLE
    // ==========================================

    @Transactional(readOnly = true)
    public SupplierResponse getSupplier(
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


        return toResponse(supplier);
    }


    // ==========================================
    // UPDATE
    // ==========================================

    public SupplierResponse updateSupplier(
            Long companyId,
            Long supplierId,
            UpdateSupplierRequest request,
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


        String supplierEmail =
                normalize(
                        request.getEmail()
                );


        if (
                supplierEmail != null &&
                        !supplierEmail.equals(
                                supplier.getEmail()
                        ) &&
                        supplierRepository
                                .existsByCompanyAndEmail(
                                        company,
                                        supplierEmail
                                )
        ) {

            throw new RuntimeException(
                    "Another supplier already uses this email"
            );
        }


        if (request.getName() != null) {

            supplier.setName(
                    request.getName().trim()
            );

        }


        supplier.setEmail(
                supplierEmail
        );


        supplier.setPhone(
                normalize(
                        request.getPhone()
                )
        );


        supplier.setAddress(
                normalize(
                        request.getAddress()
                )
        );


        supplier.setCity(
                normalize(
                        request.getCity()
                )
        );


        supplier.setState(
                normalize(
                        request.getState()
                )
        );


        supplier.setPostalCode(
                normalize(
                        request.getPostalCode()
                )
        );


        supplier.setCountry(
                normalize(
                        request.getCountry()
                )
        );


        supplier.setContactPerson(
                normalize(
                        request.getContactPerson()
                )
        );


        supplier.setTaxNumber(
                normalize(
                        request.getTaxNumber()
                )
        );


        supplier.setPaymentTerms(
                normalize(
                        request.getPaymentTerms()
                )
        );


        return toResponse(
                supplierRepository.save(
                        supplier
                )
        );
    }


    // ==========================================
    // DEACTIVATE
    // ==========================================

    public SupplierResponse deactivateSupplier(
            Long companyId,
            Long supplierId,
            String email
    ) {

        return changeStatus(
                companyId,
                supplierId,
                SupplierStatus.INACTIVE,
                email
        );
    }


    // ==========================================
    // ACTIVATE
    // ==========================================

    public SupplierResponse activateSupplier(
            Long companyId,
            Long supplierId,
            String email
    ) {

        return changeStatus(
                companyId,
                supplierId,
                SupplierStatus.ACTIVE,
                email
        );
    }


    // ==========================================
    // SEARCH
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupplierResponse> searchSuppliers(
            Long companyId,
            String name,
            String email
    ) {

        Company company =
                getCompanyForUser(
                        companyId,
                        email
                );


        if (
                name == null ||
                        name.isBlank()
        ) {

            return supplierRepository
                    .findByCompany(company)
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }


        return supplierRepository
                .findByCompanyAndNameContainingIgnoreCase(
                        company,
                        name.trim()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // ==========================================
    // CHANGE STATUS
    // ==========================================

    private SupplierResponse changeStatus(
            Long companyId,
            Long supplierId,
            SupplierStatus status,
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


        supplier.setStatus(status);


        return toResponse(
                supplierRepository.save(
                        supplier
                )
        );
    }


    // ==========================================
    // COMPANY ACCESS
    // ==========================================

    private Company getCompanyForUser(
            Long companyId,
            String email
    ) {

        /*
         * Your current User entity does not contain
         * a company relationship.
         *
         * Therefore this first validates that the
         * authenticated user exists and then loads
         * the requested company.
         *
         * If your application later adds a User ->
         * Company relationship, this method is the
         * only place that needs to change.
         */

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


    // ==========================================
    // NORMALIZE
    // ==========================================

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


    // ==========================================
    // RESPONSE MAPPER
    // ==========================================

    private SupplierResponse toResponse(
            Supplier supplier
    ) {

        return SupplierResponse
                .builder()
                .id(supplier.getId())
                .companyId(
                        supplier.getCompany()
                                .getId()
                )
                .name(supplier.getName())
                .email(supplier.getEmail())
                .phone(supplier.getPhone())
                .address(supplier.getAddress())
                .city(supplier.getCity())
                .state(supplier.getState())
                .postalCode(
                        supplier.getPostalCode()
                )
                .country(supplier.getCountry())
                .contactPerson(
                        supplier.getContactPerson()
                )
                .taxNumber(
                        supplier.getTaxNumber()
                )
                .paymentTerms(
                        supplier.getPaymentTerms()
                )
                .status(
                        supplier.getStatus()
                )
                .createdAt(
                        supplier.getCreatedAt()
                )
                .updatedAt(
                        supplier.getUpdatedAt()
                )
                .build();
    }
}