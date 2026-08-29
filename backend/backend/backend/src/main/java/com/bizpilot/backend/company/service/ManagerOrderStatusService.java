package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.OrderStatusResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ManagerOrderStatusService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final SalesOrderRepository salesOrderRepository;


    @Transactional(readOnly = true)
    public OrderStatusResponse getOrderStatus(
            String userEmail
    ) {

        // ==========================================
        // FIND USER
        // ==========================================

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


        // ==========================================
        // FIND ACTIVE MEMBERSHIP
        // ==========================================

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


        // ==========================================
        // COUNT ORDERS
        // ==========================================

        long draft =
                salesOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                SalesOrderStatus.DRAFT
                        )
                        .size();


        long confirmed =
                salesOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                SalesOrderStatus.CONFIRMED
                        )
                        .size();


        long delivered =
                salesOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                SalesOrderStatus.DELIVERED
                        )
                        .size();


        long completed =
                salesOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                SalesOrderStatus.COMPLETED
                        )
                        .size();


        long cancelled =
                salesOrderRepository
                        .findByCompanyAndStatus(
                                company,
                                SalesOrderStatus.CANCELLED
                        )
                        .size();


        long total =
                draft
                        + confirmed
                        + delivered
                        + completed
                        + cancelled;


        // ==========================================
        // RESPONSE
        // ==========================================

        return OrderStatusResponse
                .builder()
                .draft(draft)
                .confirmed(confirmed)
                .delivered(delivered)
                .completed(completed)
                .cancelled(cancelled)
                .total(total)
                .build();
    }
}