package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.Role;
import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.RoleRepository;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.*;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.enums.CustomerStatus;
import com.bizpilot.backend.company.enums.CustomerType;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.CompanyRepository;
import com.bizpilot.backend.company.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final CompanyRepository companyRepository;
    private final CompanyMembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    // =========================================================
    // AUDIT LOG
    // =========================================================

    private final AuditLogService auditLogService;


    // =========================================================
    // CREATE CUSTOMER
    // =========================================================

    @Transactional
    public CustomerResponse createCustomer(
            Long companyId,
            CreateCustomerRequest request,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );

        checkManagePermission(membership);

        String customerCode =
                generateCustomerCode(company);

        Customer customer = Customer.builder()
                .company(company)
                .customerCode(customerCode)
                .name(request.getName().trim())
                .businessName(
                        trimOrNull(
                                request.getBusinessName()
                        )
                )
                .email(
                        trimOrNull(
                                request.getEmail()
                        )
                )
                .phone(
                        trimOrNull(
                                request.getPhone()
                        )
                )
                .alternatePhone(
                        trimOrNull(
                                request.getAlternatePhone()
                        )
                )
                .address(
                        trimOrNull(
                                request.getAddress()
                        )
                )
                .city(
                        trimOrNull(
                                request.getCity()
                        )
                )
                .state(
                        trimOrNull(
                                request.getState()
                        )
                )
                .postalCode(
                        trimOrNull(
                                request.getPostalCode()
                        )
                )
                .country(
                        trimOrNull(
                                request.getCountry()
                        )
                )
                .gstin(
                        normalizeGstin(
                                request.getGstin()
                        )
                )
                .customerType(
                        request.getCustomerType()
                )
                .status(
                        CustomerStatus.ACTIVE
                )
                .build();

        Customer savedCustomer =
                customerRepository.save(customer);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "CUSTOMER_CREATED",
                "CUSTOMER",
                savedCustomer.getId(),
                "Customer "
                        + savedCustomer.getName()
                        + " was created",
                authenticatedEmail
        );


        return toResponse(savedCustomer);
    }


    // =========================================================
    // GET CUSTOMERS
    // =========================================================

    @Transactional(readOnly = true)
    public List<CustomerResponse> getCustomers(
            Long companyId,
            String authenticatedEmail,
            String search,
            CustomerStatus status,
            CustomerType customerType) {

        Company company = getCompany(companyId);

        getActiveMembership(
                company,
                authenticatedEmail
        );

        List<Customer> customers;

        if (status != null) {

            customers =
                    customerRepository
                            .findByCompanyAndStatus(
                                    company,
                                    status
                            );

        } else if (customerType != null) {

            customers =
                    customerRepository
                            .findByCompanyAndCustomerType(
                                    company,
                                    customerType
                            );

        } else {

            customers =
                    customerRepository
                            .findByCompany(company);
        }

        if (search == null ||
                search.trim().isEmpty()) {

            return customers.stream()
                    .map(this::toResponse)
                    .toList();
        }

        String keyword =
                search.trim().toLowerCase();

        return customers.stream()
                .filter(customer ->
                        contains(
                                customer.getCustomerCode(),
                                keyword
                        )
                                ||
                                contains(
                                        customer.getName(),
                                        keyword
                                )
                                ||
                                contains(
                                        customer.getBusinessName(),
                                        keyword
                                )
                                ||
                                contains(
                                        customer.getEmail(),
                                        keyword
                                )
                                ||
                                contains(
                                        customer.getPhone(),
                                        keyword
                                )
                )
                .map(this::toResponse)
                .toList();
    }


    // =========================================================
    // GET SINGLE CUSTOMER
    // =========================================================

    @Transactional(readOnly = true)
    public CustomerResponse getCustomer(
            Long companyId,
            Long customerId,
            String authenticatedEmail) {

        Company company = getCompany(companyId);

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

        return toResponse(customer);
    }


    // =========================================================
    // UPDATE CUSTOMER
    // =========================================================

    @Transactional
    public CustomerResponse updateCustomer(
            Long companyId,
            Long customerId,
            UpdateCustomerRequest request,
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
                                customerId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        customer.setName(
                request.getName().trim()
        );

        customer.setBusinessName(
                trimOrNull(
                        request.getBusinessName()
                )
        );

        customer.setEmail(
                trimOrNull(
                        request.getEmail()
                )
        );

        customer.setPhone(
                trimOrNull(
                        request.getPhone()
                )
        );

        customer.setAlternatePhone(
                trimOrNull(
                        request.getAlternatePhone()
                )
        );

        customer.setAddress(
                trimOrNull(
                        request.getAddress()
                )
        );

        customer.setCity(
                trimOrNull(
                        request.getCity()
                )
        );

        customer.setState(
                trimOrNull(
                        request.getState()
                )
        );

        customer.setPostalCode(
                trimOrNull(
                        request.getPostalCode()
                )
        );

        customer.setCountry(
                trimOrNull(
                        request.getCountry()
                )
        );

        customer.setGstin(
                normalizeGstin(
                        request.getGstin()
                )
        );

        customer.setCustomerType(
                request.getCustomerType()
        );

        Customer updatedCustomer =
                customerRepository.save(customer);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "CUSTOMER_UPDATED",
                "CUSTOMER",
                updatedCustomer.getId(),
                "Customer "
                        + updatedCustomer.getName()
                        + " was updated",
                authenticatedEmail
        );


        return toResponse(updatedCustomer);
    }


    // =========================================================
    // DEACTIVATE CUSTOMER
    // =========================================================

    @Transactional
    public CustomerResponse deactivateCustomer(
            Long companyId,
            Long customerId,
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
                                customerId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        if (customer.getStatus()
                == CustomerStatus.INACTIVE) {

            throw new RuntimeException(
                    "Customer is already inactive"
            );
        }

        customer.setStatus(
                CustomerStatus.INACTIVE
        );

        Customer savedCustomer =
                customerRepository.save(customer);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "CUSTOMER_DEACTIVATED",
                "CUSTOMER",
                savedCustomer.getId(),
                "Customer "
                        + savedCustomer.getName()
                        + " was deactivated",
                authenticatedEmail
        );


        return toResponse(savedCustomer);
    }


    // =========================================================
    // REACTIVATE CUSTOMER
    // =========================================================

    @Transactional
    public CustomerResponse reactivateCustomer(
            Long companyId,
            Long customerId,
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
                                customerId,
                                company
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        if (customer.getStatus()
                == CustomerStatus.ACTIVE) {

            throw new RuntimeException(
                    "Customer is already active"
            );
        }

        customer.setStatus(
                CustomerStatus.ACTIVE
        );

        Customer savedCustomer =
                customerRepository.save(customer);


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "CUSTOMER_REACTIVATED",
                "CUSTOMER",
                savedCustomer.getId(),
                "Customer "
                        + savedCustomer.getName()
                        + " was reactivated",
                authenticatedEmail
        );


        return toResponse(savedCustomer);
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
                    "You do not have permission to manage customers"
            );
        }
    }


    // =========================================================
    // GENERATE CUSTOMER CODE
    // =========================================================

    private String generateCustomerCode(
            Company company) {

        long count =
                customerRepository
                        .findByCompany(company)
                        .size();

        String customerCode;

        do {

            count++;

            customerCode =
                    String.format(
                            "CUST-%03d",
                            count
                    );

        } while (
                customerRepository
                        .existsByCompanyAndCustomerCode(
                                company,
                                customerCode
                        )
        );

        return customerCode;
    }


    // =========================================================
    // TRIM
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
    // NORMALIZE GSTIN
    // =========================================================

    private String normalizeGstin(
            String gstin) {

        if (gstin == null ||
                gstin.trim().isEmpty()) {

            return null;
        }

        return gstin.trim().toUpperCase();
    }


    // =========================================================
    // SEARCH
    // =========================================================

    private boolean contains(
            String value,
            String keyword) {

        return value != null &&
                value.toLowerCase()
                        .contains(keyword);
    }


    // =========================================================
    // RESPONSE
    // =========================================================

    private CustomerResponse toResponse(
            Customer customer) {

        return CustomerResponse.builder()
                .id(customer.getId())
                .companyId(
                        customer.getCompany().getId()
                )
                .customerCode(
                        customer.getCustomerCode()
                )
                .name(customer.getName())
                .businessName(
                        customer.getBusinessName()
                )
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .alternatePhone(
                        customer.getAlternatePhone()
                )
                .address(customer.getAddress())
                .city(customer.getCity())
                .state(customer.getState())
                .postalCode(
                        customer.getPostalCode()
                )
                .country(customer.getCountry())
                .gstin(customer.getGstin())
                .customerType(
                        customer.getCustomerType()
                )
                .status(
                        customer.getStatus()
                )
                .createdAt(
                        customer.getCreatedAt()
                )
                .updatedAt(
                        customer.getUpdatedAt()
                )
                .build();
    }
    // =========================================================
// CREATE CUSTOMER ACCOUNT
// =========================================================

    @Transactional
    public String createCustomerAccount(
            Long companyId,
            Long customerId,
            CreateCustomerAccountRequest request,
            String authenticatedEmail) {

        // =====================================================
        // GET COMPANY
        // =====================================================

        Company company =
                getCompany(companyId);


        // =====================================================
        // GET CURRENT USER MEMBERSHIP
        // =====================================================

        CompanyMembership membership =
                getActiveMembership(
                        company,
                        authenticatedEmail
                );


        // =====================================================
        // OWNER / MANAGER PERMISSION
        // =====================================================

        checkManagePermission(
                membership
        );


        // =====================================================
        // GET CUSTOMER
        // =====================================================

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


        // =====================================================
        // CUSTOMER MUST BE ACTIVE
        // =====================================================

        if (
                customer.getStatus()
                        != CustomerStatus.ACTIVE
        ) {

            throw new RuntimeException(
                    "Cannot create account for inactive customer"
            );
        }


        // =====================================================
        // CUSTOMER EMAIL REQUIRED
        // =====================================================

        if (
                customer.getEmail() == null ||
                        customer.getEmail().trim().isEmpty()
        ) {

            throw new RuntimeException(
                    "Customer email is required to create an account"
            );
        }


        String email =
                customer.getEmail()
                        .trim()
                        .toLowerCase();


        // =====================================================
        // CHECK EXISTING USER
        // =====================================================

        if (
                userRepository.existsByEmail(email)
        ) {

            throw new RuntimeException(
                    "A user account already exists with this email"
            );
        }


        // =====================================================
        // GET CUSTOMER ROLE
        // =====================================================

        Role customerRole =
                roleRepository
                        .findByName("CUSTOMER")
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "CUSTOMER role not found"
                                )
                        );


        // =====================================================
        // CREATE USER
        // =====================================================

        User customerUser =
                User.builder()

                        .company(company)

                        .customer(customer)

                        .name(customer.getName())

                        .email(email)

                        .password(
                                passwordEncoder.encode(
                                        request.getPassword()
                                )
                        )

                        .phone(customer.getPhone())

                        .status("ACTIVE")

                        .build();


        User savedUser =
                userRepository.save(
                        customerUser
                );


        // =====================================================
        // CREATE COMPANY MEMBERSHIP
        // =====================================================

        CompanyMembership customerMembership =
                CompanyMembership.builder()

                        .company(company)

                        .user(savedUser)

                        .role(customerRole)

                        .status("ACTIVE")

                        .build();


        membershipRepository.save(
                customerMembership
        );


        // =====================================================
        // AUDIT LOG
        // =====================================================

        auditLogService.log(
                companyId,
                "CUSTOMER_ACCOUNT_CREATED",
                "CUSTOMER",
                customer.getId(),
                "Customer account created for "
                        + customer.getName(),
                authenticatedEmail
        );


        return "Customer account created successfully";
    }
    // =========================================================
// GET MY PROFILE
// =========================================================

    @Transactional(readOnly = true)
    public CustomerProfileResponse getMyProfile(
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        Customer customer =
                user.getCustomer();

        if (customer == null) {

            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }

        return toProfileResponse(customer);
    }


// =========================================================
// UPDATE MY PROFILE
// =========================================================

    @Transactional
    public CustomerProfileResponse updateMyProfile(
            UpdateCustomerProfileRequest request,
            String authenticatedEmail) {

        User user =
                userRepository
                        .findByEmail(authenticatedEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );

        Customer customer =
                user.getCustomer();

        if (customer == null) {

            throw new RuntimeException(
                    "Customer account is not linked"
            );
        }


        // =====================================================
        // NORMALIZE EMAIL
        // =====================================================

        String newEmail =
                trimOrNull(request.getEmail());

        if (newEmail != null) {

            newEmail =
                    newEmail.toLowerCase();

            /*
             * The email belongs to the User authentication
             * account, so check whether another user already
             * owns this email.
             */
            userRepository
                    .findByEmail(newEmail)
                    .ifPresent(existingUser -> {

                        if (!existingUser.getId()
                                .equals(user.getId())) {

                            throw new RuntimeException(
                                    "Email is already in use"
                            );
                        }
                    });

            customer.setEmail(newEmail);

            /*
             * Keep login email synchronized with
             * customer profile email.
             */
            user.setEmail(newEmail);
        }


        // =====================================================
        // CUSTOMER INFORMATION
        // =====================================================

        customer.setName(
                request.getName().trim()
        );

        customer.setBusinessName(
                trimOrNull(
                        request.getBusinessName()
                )
        );

        customer.setPhone(
                trimOrNull(
                        request.getPhone()
                )
        );

        customer.setAlternatePhone(
                trimOrNull(
                        request.getAlternatePhone()
                )
        );

        customer.setAddress(
                trimOrNull(
                        request.getAddress()
                )
        );

        customer.setCity(
                trimOrNull(
                        request.getCity()
                )
        );

        customer.setState(
                trimOrNull(
                        request.getState()
                )
        );

        customer.setPostalCode(
                trimOrNull(
                        request.getPostalCode()
                )
        );

        customer.setCountry(
                trimOrNull(
                        request.getCountry()
                )
        );


        // =====================================================
        // KEEP USER INFORMATION SYNCHRONIZED
        // =====================================================

        user.setName(
                customer.getName()
        );

        user.setPhone(
                customer.getPhone()
        );


        // =====================================================
        // SAVE
        // =====================================================

        Customer savedCustomer =
                customerRepository.save(
                        customer
                );

        userRepository.save(user);


        return toProfileResponse(
                savedCustomer
        );
    }


// =========================================================
// PROFILE RESPONSE
// =========================================================

    private CustomerProfileResponse toProfileResponse(
            Customer customer) {

        return CustomerProfileResponse.builder()

                .id(customer.getId())

                .companyId(
                        customer.getCompany().getId()
                )

                .customerCode(
                        customer.getCustomerCode()
                )

                .name(
                        customer.getName()
                )

                .businessName(
                        customer.getBusinessName()
                )

                .email(
                        customer.getEmail()
                )

                .phone(
                        customer.getPhone()
                )

                .alternatePhone(
                        customer.getAlternatePhone()
                )

                .address(
                        customer.getAddress()
                )

                .city(
                        customer.getCity()
                )

                .state(
                        customer.getState()
                )

                .postalCode(
                        customer.getPostalCode()
                )

                .country(
                        customer.getCountry()
                )

                .gstin(
                        customer.getGstin()
                )

                .customerType(
                        customer.getCustomerType()
                )

                .status(
                        customer.getStatus()
                )

                .createdAt(
                        customer.getCreatedAt()
                )

                .updatedAt(
                        customer.getUpdatedAt()
                )

                .build();
    }
}