package com.bizpilot.backend.company.repository;

import com.bizpilot.backend.company.entity.Category;
import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.company.enums.ProductStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository
        extends JpaRepository<Product, Long> {

    List<Product> findByCompany(Company company);

    List<Product> findByCompanyAndStatus(
            Company company,
            ProductStatus status
    );

    Optional<Product> findByIdAndCompany(
            Long id,
            Company company
    );

    List<Product> findByCompanyAndCategory(
            Company company,
            Category category
    );

    boolean existsByCompanyAndSku(
            Company company,
            String sku
    );

    boolean existsByCompanyAndSkuAndIdNot(
            Company company,
            String sku,
            Long id
    );

    @Query("""
            SELECT p
            FROM Product p
            WHERE p.company = :company
              AND p.currentStock <= p.minimumStock
            ORDER BY p.currentStock ASC
            """)
    List<Product> findLowStockProducts(
            @Param("company") Company company
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT p
            FROM Product p
            WHERE p.id = :id
              AND p.company = :company
            """)
    Optional<Product> findByIdAndCompanyForUpdate(
            @Param("id") Long id,
            @Param("company") Company company
    );
}