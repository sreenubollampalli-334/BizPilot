package com.bizpilot.backend.company.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(
        name = "purchase_items",
        indexes = {
                @Index(
                        name = "idx_purchase_item_purchase",
                        columnList = "purchase_id"
                ),
                @Index(
                        name = "idx_purchase_item_product",
                        columnList = "product_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "purchase_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_purchase_item_purchase"
            )
    )
    private Purchase purchase;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "product_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_purchase_item_product"
            )
    )
    private Product product;

    @Column(
            precision = 15,
            scale = 3,
            nullable = false
    )
    private BigDecimal quantity;

    @Column(
            name = "unit_price",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal unitPrice;

    @Column(
            name = "discount_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(
            name = "tax_rate",
            precision = 5,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal taxRate = BigDecimal.ZERO;

    @Column(
            name = "tax_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal taxAmount = BigDecimal.ZERO;

    @Column(
            name = "total_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal totalAmount = BigDecimal.ZERO;
}