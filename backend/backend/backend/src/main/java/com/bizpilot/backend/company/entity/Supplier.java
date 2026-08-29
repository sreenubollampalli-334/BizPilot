package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.SupplierStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "suppliers",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_supplier_company_email",
                        columnNames = {
                                "company_id",
                                "email"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_supplier_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_supplier_company_status",
                        columnList = "company_id,status"
                ),
                @Index(
                        name = "idx_supplier_company_name",
                        columnList = "company_id,name"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Supplier {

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
                    name = "fk_supplier_company"
            )
    )
    private Company company;


    // ==========================================
    // BASIC INFORMATION
    // ==========================================

    @Column(
            nullable = false,
            length = 150
    )
    private String name;


    @Column(
            length = 150
    )
    private String email;


    @Column(
            length = 30
    )
    private String phone;


    @Column(
            length = 255
    )
    private String address;


    @Column(
            length = 100
    )
    private String city;


    @Column(
            length = 100
    )
    private String state;


    @Column(
            name = "postal_code",
            length = 20
    )
    private String postalCode;


    @Column(
            length = 100
    )
    private String country;


    // ==========================================
    // CONTACT PERSON
    // ==========================================

    @Column(
            name = "contact_person",
            length = 150
    )
    private String contactPerson;


    // ==========================================
    // TAX / BUSINESS INFORMATION
    // ==========================================

    @Column(
            name = "tax_number",
            length = 100
    )
    private String taxNumber;


    @Column(
            name = "payment_terms",
            length = 100
    )
    private String paymentTerms;


    // ==========================================
    // STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 20
    )
    @Builder.Default
    private SupplierStatus status =
            SupplierStatus.ACTIVE;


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


    @Column(
            name = "updated_at"
    )
    private LocalDateTime updatedAt;


    @PreUpdate
    public void onUpdate() {

        updatedAt =
                LocalDateTime.now();
    }
}