package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.ProductStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "products",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_product_company_sku",
                        columnNames = {"company_id", "sku"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_product_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_product_category",
                        columnList = "category_id"
                ),
                @Index(
                        name = "idx_product_company_status",
                        columnList = "company_id,status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_product_company"
            )
    )
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "category_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_product_category"
            )
    )
    private Category category;

    @Column(
            nullable = false,
            length = 50
    )
    private String sku;

    @Column(
            nullable = false,
            length = 150
    )
    private String name;

    @Column(length = 500)
    private String description;

    @Column(
            nullable = false,
            length = 20
    )
    private String unit;

    @Column(
            name = "purchase_price",
            nullable = false,
            precision = 12,
            scale = 2
    )
    private BigDecimal purchasePrice;

    @Column(
            name = "selling_price",
            nullable = false,
            precision = 12,
            scale = 2
    )
    private BigDecimal sellingPrice;

    @Column(
            name = "current_stock",
            nullable = false,
            precision = 12,
            scale = 3
    )
    @Builder.Default
    private BigDecimal currentStock = BigDecimal.ZERO;

    @Column(
            name = "minimum_stock",
            nullable = false,
            precision = 12,
            scale = 3
    )
    @Builder.Default
    private BigDecimal minimumStock = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 20
    )
    @Builder.Default
    private ProductStatus status = ProductStatus.ACTIVE;

    @Column(
            name = "created_at",
            nullable = false
    )
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }


}