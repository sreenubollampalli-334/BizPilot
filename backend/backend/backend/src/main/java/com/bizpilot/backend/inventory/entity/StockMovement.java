package com.bizpilot.backend.inventory.entity;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Product;
import com.bizpilot.backend.inventory.enums.StockMovementType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "stock_movements",
        indexes = {
                @Index(
                        name = "idx_stock_movement_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_stock_movement_product",
                        columnList = "product_id"
                ),
                @Index(
                        name = "idx_stock_movement_created_at",
                        columnList = "created_at"
                ),
                @Index(
                        name = "idx_stock_movement_product_created",
                        columnList = "product_id,created_at"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Company that owns this stock movement.
     * Keeping company_id directly here helps enforce
     * tenant isolation and makes company-based queries efficient.
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_stock_movement_company"
            )
    )
    private Company company;

    /**
     * Product whose stock was changed.
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "product_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_stock_movement_product"
            )
    )
    private Product product;

    /**
     * Reason/category for the stock change.
     */
    @Enumerated(EnumType.STRING)
    @Column(
            name = "movement_type",
            nullable = false,
            length = 30
    )
    private StockMovementType movementType;

    /**
     * Quantity changed.
     *
     * Positive value = stock added
     * Negative value = stock removed
     */
    @Column(
            nullable = false,
            precision = 12,
            scale = 3
    )
    private BigDecimal quantity;

    /**
     * Stock before this movement.
     */
    @Column(
            name = "previous_stock",
            nullable = false,
            precision = 12,
            scale = 3
    )
    private BigDecimal previousStock;

    /**
     * Stock after this movement.
     */
    @Column(
            name = "new_stock",
            nullable = false,
            precision = 12,
            scale = 3
    )
    private BigDecimal newStock;

    /**
     * Optional explanation for manual operations.
     */
    @Column(length = 500)
    private String reason;

    /**
     * Optional external reference.
     *
     * Examples:
     * PO-1001
     * ORD-2001
     * INV-3001
     */
    @Column(length = 100)
    private String reference;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}