package com.bizpilot.backend.inventory.repository;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.inventory.entity.StockMovement;
import com.bizpilot.backend.inventory.enums.StockMovementType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockMovementRepository
        extends JpaRepository<StockMovement, Long> {

    /*
     * Get all stock movements for a particular product.
     */
    List<StockMovement> findByCompanyAndProductOrderByCreatedAtDesc(
            Company company,
            Product product
    );

    /*
     * Get stock movements for a product filtered by movement type.
     */
    List<StockMovement> findByCompanyAndProductAndMovementTypeOrderByCreatedAtDesc(
            Company company,
            Product product,
            StockMovementType movementType
    );

    /*
     * Get latest stock movements for a company.
     */
    List<StockMovement> findByCompanyOrderByCreatedAtDesc(
            Company company,
            Pageable pageable
    );

    /*
     * Get latest stock movements for a particular product.
     */
    List<StockMovement> findByCompanyAndProductOrderByCreatedAtDesc(
            Company company,
            Product product,
            Pageable pageable
    );

    /*
     * Count movements for a product.
     */
    long countByCompanyAndProduct(
            Company company,
            Product product
    );
}