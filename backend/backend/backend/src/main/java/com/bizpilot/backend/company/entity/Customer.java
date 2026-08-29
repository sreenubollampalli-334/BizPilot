package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.CustomerStatus;
import com.bizpilot.backend.company.enums.CustomerType;
import jakarta.persistence.*;
import lombok.*;
import com.bizpilot.backend.company.entity.Customer;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "customers",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_customer_company_code",
                        columnNames = {"company_id", "customer_code"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_customer_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_customer_company_status",
                        columnList = "company_id,status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_customer_company"
            )
    )
    private Company company;

    @Column(
            name = "customer_code",
            nullable = false,
            length = 50
    )
    private String customerCode;

    @Column(
            nullable = false,
            length = 150
    )
    private String name;

    @Column(
            name = "business_name",
            length = 200
    )
    private String businessName;

    @Column(length = 150)
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(
            name = "alternate_phone",
            length = 20
    )
    private String alternatePhone;

    @Column(length = 300)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(length = 100)
    private String state;

    @Column(
            name = "postal_code",
            length = 20
    )
    private String postalCode;

    @Column(length = 100)
    private String country;

    @Column(length = 15)
    private String gstin;

    @Enumerated(EnumType.STRING)
    @Column(
            name = "customer_type",
            nullable = false,
            length = 20
    )
    private CustomerType customerType;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 20
    )
    @Builder.Default
    private CustomerStatus status = CustomerStatus.ACTIVE;

    @Column(
            name = "created_at",
            nullable = false
    )
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }



}