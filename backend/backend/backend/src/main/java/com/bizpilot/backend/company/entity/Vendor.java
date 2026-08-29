package com.bizpilot.backend.company.entity;

import com.bizpilot.backend.company.enums.VendorStatus;
import com.bizpilot.backend.company.enums.VendorType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "vendors",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_vendor_company_code",
                        columnNames = {"company_id", "vendor_code"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_vendor_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_vendor_company_status",
                        columnList = "company_id,status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vendor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_vendor_company"
            )
    )
    private Company company;

    @Column(
            name = "vendor_code",
            nullable = false,
            length = 50
    )
    private String vendorCode;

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
            name = "vendor_type",
            nullable = false,
            length = 20
    )
    private VendorType vendorType;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 20
    )
    @Builder.Default
    private VendorStatus status = VendorStatus.ACTIVE;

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