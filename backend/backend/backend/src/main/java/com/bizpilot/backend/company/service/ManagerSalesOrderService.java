package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.ManagerSalesOrderResponse;
import com.bizpilot.backend.company.dto.SalesOrderStatusSummaryResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerSalesOrderService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository
            membershipRepository;

    private final SalesOrderRepository
            salesOrderRepository;


    // =========================================================
    // GET COMPANY
    // =========================================================

    private Company getCompany(
            String userEmail
    ) {

        User user =
                userRepository
                        .findByEmail(userEmail)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Authenticated user not found"
                                )
                        );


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


        return membership.getCompany();
    }


    // =========================================================
    // GET ALL SALES ORDERS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ManagerSalesOrderResponse>
    getOrders(
            String userEmail
    ) {

        Company company =
                getCompany(userEmail);


        return salesOrderRepository
                .findByCompany(company)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // =========================================================
    // GET BY STATUS
    // =========================================================

    @Transactional(readOnly = true)
    public List<ManagerSalesOrderResponse>
    getOrdersByStatus(
            String userEmail,
            SalesOrderStatus status
    ) {

        Company company =
                getCompany(userEmail);


        return salesOrderRepository
                .findByCompanyAndStatus(
                        company,
                        status
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }


    // =========================================================
    // STATUS SUMMARY
    // =========================================================

    @Transactional(readOnly = true)
    public SalesOrderStatusSummaryResponse
    getStatusSummary(
            String userEmail
    ) {

        Company company =
                getCompany(userEmail);


        long draft =
                salesOrderRepository
                        .countByCompanyAndStatus(
                                company,
                                SalesOrderStatus.DRAFT
                        );


        long confirmed =
                salesOrderRepository
                        .countByCompanyAndStatus(
                                company,
                                SalesOrderStatus.CONFIRMED
                        );


        long delivered =
                salesOrderRepository
                        .countByCompanyAndStatus(
                                company,
                                SalesOrderStatus.DELIVERED
                        );


        long completed =
                salesOrderRepository
                        .countByCompanyAndStatus(
                                company,
                                SalesOrderStatus.COMPLETED
                        );


        long cancelled =
                salesOrderRepository
                        .countByCompanyAndStatus(
                                company,
                                SalesOrderStatus.CANCELLED
                        );


        return SalesOrderStatusSummaryResponse
                .builder()

                .draft(draft)

                .confirmed(confirmed)

                .delivered(delivered)

                .completed(completed)

                .cancelled(cancelled)

                .total(
                        draft
                                + confirmed
                                + delivered
                                + completed
                                + cancelled
                )

                .build();
    }


    // =========================================================
    // MAP RESPONSE
    // =========================================================

    private ManagerSalesOrderResponse
    mapToResponse(
            SalesOrder order
    ) {

        String customerName =
                order.getCustomer() != null
                        ? order.getCustomer().getName()
                        : "Unknown Customer";


        return ManagerSalesOrderResponse
                .builder()

                .id(
                        order.getId()
                )

                .orderNumber(
                        order.getOrderNumber()
                )

                .customerName(
                        customerName
                )

                .orderDate(
                        order.getOrderDate()
                )

                .grandTotal(
                        order.getGrandTotal()
                )

                .status(
                        order.getStatus()
                                .name()
                )

                .build();
    }
}