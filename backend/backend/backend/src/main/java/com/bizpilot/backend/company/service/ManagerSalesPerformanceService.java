package com.bizpilot.backend.company.service;

import com.bizpilot.backend.Authentication.entity.User;
import com.bizpilot.backend.Authentication.repository.UserRepository;
import com.bizpilot.backend.company.dto.SalesPerformanceResponse;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.CompanyMembership;
import com.bizpilot.backend.company.repository.CompanyMembershipRepository;
import com.bizpilot.backend.company.repository.SalesOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ManagerSalesPerformanceService {

    private final UserRepository userRepository;

    private final CompanyMembershipRepository membershipRepository;

    private final SalesOrderRepository salesOrderRepository;


    @Transactional(readOnly = true)
    public SalesPerformanceResponse getSalesPerformance(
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
        // FIND COMPANY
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
        // DATE RANGE
        // ==========================================

        LocalDate startDate =
                LocalDate.of(
                        LocalDate.now().getYear(),
                        1,
                        1
                );

        LocalDate endDate =
                LocalDate.now();


        // ==========================================
        // MONTHLY REVENUE
        // ==========================================

        List<Object[]> results =
                salesOrderRepository
                        .getMonthlyRevenue(
                                company,
                                startDate,
                                endDate
                        );


        // ==========================================
        // INITIALIZE ALL 12 MONTHS
        // ==========================================

        List<String> labels =
                new ArrayList<>();

        List<BigDecimal> values =
                new ArrayList<>();


        for (Month month : Month.values()) {

            labels.add(
                    month.name()
                            .substring(0, 1)
                            .toUpperCase()
                            +
                            month.name()
                                    .substring(1, 3)
                                    .toLowerCase()
            );

            values.add(
                    BigDecimal.ZERO
            );
        }


        // ==========================================
        // FILL MONTHLY DATA
        // ==========================================

        for (Object[] row : results) {

            Integer monthNumber =
                    ((Number) row[0]).intValue();

            BigDecimal amount =
                    row[1] instanceof BigDecimal
                            ? (BigDecimal) row[1]
                            : BigDecimal.valueOf(
                            ((Number) row[1])
                                    .doubleValue()
                    );

            values.set(
                    monthNumber - 1,
                    amount
            );
        }


        // ==========================================
        // TOTAL SALES
        // ==========================================

        BigDecimal totalSales =
                values.stream()
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );


        // ==========================================
        // RESPONSE
        // ==========================================

        return SalesPerformanceResponse
                .builder()
                .labels(labels)
                .values(values)
                .totalSales(totalSales)
                .build();
    }
}