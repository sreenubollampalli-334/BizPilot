package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.PaymentMethod;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "customer_payments",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_customer_payment_company_number",
                        columnNames = {
                                "company_id",
                                "payment_number"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_customer_payment_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_customer_payment_invoice",
                        columnList = "invoice_id"
                ),
                @Index(
                        name = "idx_customer_payment_customer",
                        columnList = "customer_id"
                ),
                @Index(
                        name = "idx_customer_payment_date",
                        columnList = "company_id,payment_date"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_customer_payment_company"
            )
    )
    private Company company;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "invoice_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_customer_payment_invoice"
            )
    )
    private Invoice invoice;

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "customer_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_customer_payment_customer"
            )
    )
    private Customer customer;

    @Column(
            name = "payment_number",
            nullable = false,
            length = 50
    )
    private String paymentNumber;

    @Column(
            name = "payment_date",
            nullable = false
    )
    private LocalDate paymentDate;

    @Column(
            nullable = false,
            precision = 15,
            scale = 2
    )
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "payment_method",
            nullable = false,
            length = 30
    )
    private PaymentMethod paymentMethod;

    @Column(
            name = "reference_number",
            length = 150
    )
    private String referenceNumber;

    @Column(length = 500)
    private String notes;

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
}