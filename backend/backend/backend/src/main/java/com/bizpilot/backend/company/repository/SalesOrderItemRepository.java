package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.entity.SalesOrder;
import com.bizpilot.backend.company.entity.SalesOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SalesOrderItemRepository
        extends JpaRepository<SalesOrderItem, Long> {

    List<SalesOrderItem> findBySalesOrder(
            SalesOrder salesOrder
    );

    List<SalesOrderItem> findByProduct(
            Product product
    );

    void deleteBySalesOrder(
            SalesOrder salesOrder
    );
}