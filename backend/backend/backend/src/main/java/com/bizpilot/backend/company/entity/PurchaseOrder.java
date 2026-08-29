package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.PurchaseOrderStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "purchase_orders",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_purchase_order_company_number",
                        columnNames = {
                                "company_id",
                                "purchase_order_number"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_purchase_order_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_purchase_order_company_supplier",
                        columnList = "company_id,supplier_id"
                ),
                @Index(
                        name = "idx_purchase_order_company_date",
                        columnList = "company_id,order_date"
                ),
                @Index(
                        name = "idx_purchase_order_company_status",
                        columnList = "company_id,status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // ==========================================
    // COMPANY
    // ==========================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_purchase_order_company"
            )
    )
    private Company company;


    // ==========================================
    // SUPPLIER
    // ==========================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "supplier_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_purchase_order_supplier"
            )
    )
    private Supplier supplier;


    // ==========================================
    // ORDER NUMBER
    // ==========================================

    @Column(
            name = "purchase_order_number",
            nullable = false,
            length = 50
    )
    private String purchaseOrderNumber;


    // ==========================================
    // ORDER DATE
    // ==========================================

    @Column(
            name = "order_date",
            nullable = false
    )
    private LocalDate orderDate;


    // ==========================================
    // EXPECTED DELIVERY DATE
    // ==========================================

    @Column(
            name = "expected_delivery_date"
    )
    private LocalDate expectedDeliveryDate;


    // ==========================================
    // TOTALS
    // ==========================================

    @Column(
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal subtotal =
            BigDecimal.ZERO;


    @Column(
            name = "discount_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal discountAmount =
            BigDecimal.ZERO;


    @Column(
            name = "tax_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal taxAmount =
            BigDecimal.ZERO;


    @Column(
            name = "grand_total",
            precision = 15,
            scale = 2,
            nullable = false
    )
    @Builder.Default
    private BigDecimal grandTotal =
            BigDecimal.ZERO;


    // ==========================================
    // STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    @Builder.Default
    private PurchaseOrderStatus status =
            PurchaseOrderStatus.DRAFT;


    // ==========================================
    // NOTES
    // ==========================================

    @Column(length = 500)
    private String notes;


    // ==========================================
    // ITEMS
    // ==========================================

    @OneToMany(
            mappedBy = "purchaseOrder",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<PurchaseOrderItem> items =
            new ArrayList<>();


    // ==========================================
    // TIMESTAMPS
    // ==========================================

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    @Builder.Default
    private LocalDateTime createdAt =
            LocalDateTime.now();


    @Column(name = "updated_at")
    private LocalDateTime updatedAt;


    // ==========================================
    // UPDATE TIMESTAMP
    // ==========================================

    @PreUpdate
    public void onUpdate() {

        updatedAt =
                LocalDateTime.now();
    }


    // ==========================================
    // ADD ITEM
    // ==========================================

    public void addItem(
            PurchaseOrderItem item
    ) {

        items.add(item);

        item.setPurchaseOrder(this);
    }


    // ==========================================
    // REMOVE ITEM
    // ==========================================

    public void removeItem(
            PurchaseOrderItem item
    ) {

        items.remove(item);

        item.setPurchaseOrder(null);
    }
}