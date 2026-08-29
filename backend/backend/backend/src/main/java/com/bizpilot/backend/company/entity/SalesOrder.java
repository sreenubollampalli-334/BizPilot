package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.PaymentStatus;
import com.bizpilot.backend.company.enums.SalesOrderStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "sales_orders",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_sales_order_company_number",
                        columnNames = {
                                "company_id",
                                "order_number"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_sales_order_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_sales_order_company_customer",
                        columnList = "company_id,customer_id"
                ),
                @Index(
                        name = "idx_sales_order_company_date",
                        columnList = "company_id,order_date"
                ),
                @Index(
                        name = "idx_sales_order_company_status",
                        columnList = "company_id,status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalesOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_sales_order_company"
            )
    )
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "customer_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_sales_order_customer"
            )
    )
    private Customer customer;

    @Column(
            name = "order_number",
            nullable = false,
            length = 50
    )
    private String orderNumber;

    @Column(
            name = "order_date",
            nullable = false
    )
    private LocalDate orderDate;

    @Column(
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal subtotal;

    @Column(
            name = "discount_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal discountAmount;

    @Column(
            name = "tax_amount",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal taxAmount;

    @Column(
            name = "grand_total",
            precision = 15,
            scale = 2,
            nullable = false
    )
    private BigDecimal grandTotal;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    @Builder.Default
    private SalesOrderStatus status =
            SalesOrderStatus.DRAFT;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "payment_status",
            nullable = false,
            length = 30
    )
    @Builder.Default
    private PaymentStatus paymentStatus =
            PaymentStatus.UNPAID;

    @Column(length = 500)
    private String notes;

    @OneToMany(
            mappedBy = "salesOrder",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<SalesOrderItem> items =
            new ArrayList<>();

    @Column(
            name = "created_at",
            nullable = false
    )
    @Builder.Default
    private LocalDateTime createdAt =
            LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void addItem(SalesOrderItem item) {

        items.add(item);
        item.setSalesOrder(this);
    }

    public void removeItem(SalesOrderItem item) {

        items.remove(item);
        item.setSalesOrder(null);
    }
}