package com.bizpilot.backend.company.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(
        name = "invoice_items",
        indexes = {
                @Index(
                        name = "idx_invoice_item_invoice",
                        columnList = "invoice_id"
                ),
                @Index(
                        name = "idx_invoice_item_product",
                        columnList = "product_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "invoice_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_invoice_item_invoice"
            )
    )
    private Invoice invoice;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "product_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_invoice_item_product"
            )
    )
    private Product product;

    @Column(
            name = "product_name",
            nullable = false,
            length = 255
    )
    private String productName;

    @Column(nullable = false)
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