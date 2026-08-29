package com.bizpilot.backend.company.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "audit_logs",
        indexes = {
                @Index(
                        name = "idx_audit_company",
                        columnList = "company_id"
                ),
                @Index(
                        name = "idx_audit_company_created",
                        columnList = "company_id,created_at"
                ),
                @Index(
                        name = "idx_audit_company_action",
                        columnList = "company_id,action"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "company_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_audit_log_company"
            )
    )
    private Company company;

    @Column(
            nullable = false,
            length = 100
    )
    private String action;

    @Column(
            name = "entity_type",
            nullable = false,
            length = 100
    )
    private String entityType;

    @Column(
            name = "entity_id"
    )
    private Long entityId;

    @Column(
            name = "description",
            nullable = false,
            length = 500
    )
    private String description;

    @Column(
            name = "performed_by",
            nullable = false,
            length = 150
    )
    private String performedBy;

    @Column(
            name = "created_at",
            nullable = false
    )
    @Builder.Default
    private LocalDateTime createdAt =
            LocalDateTime.now();
}