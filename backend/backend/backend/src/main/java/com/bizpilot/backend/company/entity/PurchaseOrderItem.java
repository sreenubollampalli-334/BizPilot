package com.bizpilot.backend.company.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(
        name = "purchase_order_items",
        indexes = {
                @Index(
                        name = "idx_purchase_order_item_order",
                        columnList = "purchase_order_id"
                ),
                @Index(
                        name = "idx_purchase_order_item_product",
                        columnList = "product_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // ==========================================
    // PURCHASE ORDER
    // ==========================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "purchase_order_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_purchase_order_item_order"
            )
    )
    private PurchaseOrder purchaseOrder;


    // ==========================================
    // PRODUCT
    // ==========================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "product_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_purchase_order_item_product"
            )
    )
    private Product product;


    // ==========================================
    // QUANTITY
    // ==========================================

    @Column(
            nullable = false,
            precision = 12,
            scale = 3
    )
    private BigDecimal quantity;


    // ==========================================
    // UNIT PRICE
    // ==========================================

    @Column(
            name = "unit_price",
            nullable = false,
            precision = 15,
            scale = 2
    )
    private BigDecimal unitPrice;


    // ==========================================
    // DISCOUNT
    // ==========================================

    @Column(
            name = "discount_amount",
            nullable = false,
            precision = 15,
            scale = 2
    )
    @Builder.Default
    private BigDecimal discountAmount =
            BigDecimal.ZERO;


    // ==========================================
    // TAX
    // ==========================================

    @Column(
            name = "tax_amount",
            nullable = false,
            precision = 15,
            scale = 2
    )
    @Builder.Default
    private BigDecimal taxAmount =
            BigDecimal.ZERO;


    // ==========================================
    // LINE TOTAL
    // ==========================================

    @Column(
            name = "line_total",
            nullable = false,
            precision = 15,
            scale = 2
    )
    @Builder.Default
    private BigDecimal lineTotal =
            BigDecimal.ZERO;
}