package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.entity.PurchaseOrder;
import com.bizpilot.backend.company.entity.PurchaseOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PurchaseOrderItemRepository
        extends JpaRepository<
        PurchaseOrderItem,
        Long> {

    List<PurchaseOrderItem>
    findByPurchaseOrder(
            PurchaseOrder purchaseOrder
    );


    List<PurchaseOrderItem>
    findByProduct(
            Product product
    );
}