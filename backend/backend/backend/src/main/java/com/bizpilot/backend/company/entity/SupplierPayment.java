package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.SupplierPaymentMethod;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "supplier_payments",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_supplier_payment_company_number",
                        columnNames = {
                                "company_id",
                                "payment_number"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_supplier_payment_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_supplier_payment_supplier",
                        columnList = "supplier_id"
                ),
                @Index(
                        name = "idx_supplier_payment_purchase_order",
                        columnList = "purchase_order_id"
                ),
                @Index(
                        name = "idx_supplier_payment_company_date",
                        columnList = "company_id,payment_date"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupplierPayment {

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
                    name = "fk_supplier_payment_company"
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
                    name = "fk_supplier_payment_supplier"
            )
    )
    private Supplier supplier;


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
                    name = "fk_supplier_payment_purchase_order"
            )
    )
    private PurchaseOrder purchaseOrder;


    // ==========================================
    // PAYMENT NUMBER
    // ==========================================

    @Column(
            name = "payment_number",
            nullable = false,
            length = 50
    )
    private String paymentNumber;


    // ==========================================
    // PAYMENT DATE
    // ==========================================

    @Column(
            name = "payment_date",
            nullable = false
    )
    private LocalDate paymentDate;


    // ==========================================
    // AMOUNT
    // ==========================================

    @Column(
            nullable = false,
            precision = 15,
            scale = 2
    )
    private BigDecimal amount;


    // ==========================================
    // PAYMENT METHOD
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
            name = "payment_method",
            nullable = false,
            length = 30
    )
    private SupplierPaymentMethod paymentMethod;


    // ==========================================
    // REFERENCE
    // ==========================================

    @Column(
            name = "reference_number",
            length = 150
    )
    private String referenceNumber;


    // ==========================================
    // NOTES
    // ==========================================

    @Column(length = 500)
    private String notes;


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


    @PreUpdate
    public void onUpdate() {

        updatedAt =
                LocalDateTime.now();
    }
}