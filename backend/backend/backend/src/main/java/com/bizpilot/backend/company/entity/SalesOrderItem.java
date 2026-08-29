package com.bizpilot.backend.company.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(
        name = "sales_order_items",
        indexes = {
                @Index(
                        name = "idx_sales_order_item_order",
                        columnList = "sales_order_id"
                ),
                @Index(
                        name = "idx_sales_order_item_product",
                        columnList = "product_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "sales_order_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_sales_order_item_order"
            )
    )
    private SalesOrder salesOrder;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "product_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_sales_order_item_product"
            )
    )
    private Product product;

    @Column(
            name = "product_name",
            nullable = false,
            length = 255
    )
    private String productName;

    @Column(
            nullable = false
    )
    private Integer quantity;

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
    private BigDecimal discountAmount;

    @Column(
            name = "tax_rate",
            precision = 5,
            scale = 2,
            nullable = false
    )
    private BigDecimal taxRate;

    @Column(
            name = "tax_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal taxAmount;

    @Column(
            name = "total_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal totalAmount;
}