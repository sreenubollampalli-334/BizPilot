package com.bizpilot.backend.Authentication.entity;

import com.bizpilot.backend.company.entity.Company;
import com.bizpilot.backend.company.entity.Customer;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_email",
                        columnNames = "email"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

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
                    name = "fk_user_company"
            )
    )
    private Company company;


    // ==========================================
    // CUSTOMER ACCOUNT
    // ==========================================

    @OneToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "customer_id",
            foreignKey = @ForeignKey(
                    name = "fk_user_customer"
            )
    )
    private Customer customer;


    // ==========================================
    // USER INFORMATION
    // ==========================================

    @Column(
            nullable = false,
            length = 100
    )
    private String name;


    @Column(
            nullable = false,
            unique = true,
            length = 150
    )
    private String email;


    @Column(
            nullable = false
    )
    private String password;


    @Column(length = 20)
    private String phone;


    @Column(
            nullable = false,
            length = 20
    )
    @Builder.Default
    private String status = "ACTIVE";


    // ==========================================
    // TIMESTAMPS
    // ==========================================

    @Column(
            name = "created_at",
            nullable = false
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

        updatedAt = LocalDateTime.now();
    }
}