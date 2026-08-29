package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.entity.Purchase;
import com.bizpilot.backend.company.entity.PurchaseItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PurchaseItemRepository
        extends JpaRepository<PurchaseItem, Long> {

    List<PurchaseItem> findByPurchase(
            Purchase purchase
    );

    List<PurchaseItem> findByProduct(
            Product product
    );

    void deleteByPurchase(
            Purchase purchase
    );
}