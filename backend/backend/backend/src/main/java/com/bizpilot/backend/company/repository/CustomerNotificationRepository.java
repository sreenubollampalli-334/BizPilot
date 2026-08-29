package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Customer;
import com.bizpilot.backend.company.entity.CustomerNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerNotificationRepository
        extends JpaRepository<CustomerNotification, Long> {

    List<CustomerNotification>
    findByCustomerOrderByCreatedAtDesc(
            Customer customer
    );

    List<CustomerNotification>
    findByCustomerAndReadFalseOrderByCreatedAtDesc(
            Customer customer
    );

    long countByCustomerAndReadFalse(
            Customer customer
    );
}