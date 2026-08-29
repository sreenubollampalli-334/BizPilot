package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.InvoiceStatus;
import com.bizpilot.backend.company.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "invoices",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_invoice_company_number",
                        columnNames = {
                                "company_id",
                                "invoice_number"
                        }
                ),
                @UniqueConstraint(
                        name = "uk_invoice_sales_order",
                        columnNames = "sales_order_id"
                )
        },
        indexes = {
                @Index(
                        name = "idx_invoice_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_invoice_company_customer",
                        columnList = "company_id,customer_id"
                ),
                @Index(
                        name = "idx_invoice_company_date",
                        columnList = "company_id,invoice_date"
                ),
                @Index(
                        name = "idx_invoice_company_status",
                        columnList = "company_id,status"
                ),
                @Index(
                        name = "idx_invoice_company_payment_status",
                        columnList = "company_id,payment_status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_invoice_company"
            )
    )
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "customer_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_invoice_customer"
            )
    )
    private Customer customer;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "sales_order_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_invoice_sales_order"
            )
    )
    private SalesOrder salesOrder;

    @Column(
            name = "invoice_number",
            nullable = false,
            length = 50
    )
    private String invoiceNumber;

    @Column(
            name = "invoice_date",
            nullable = false
    )
    private LocalDate invoiceDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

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
    private InvoiceStatus status =
            InvoiceStatus.DRAFT;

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
            mappedBy = "invoice",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<InvoiceItem> items =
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

    public void addItem(InvoiceItem item) {

        items.add(item);
        item.setInvoice(this);
    }

    public void removeItem(InvoiceItem item) {

        items.remove(item);
        item.setInvoice(null);
    }
}