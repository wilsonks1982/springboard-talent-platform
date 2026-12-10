package org.wilsonks.backend.employer.domain;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "employer_engagements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployerEngagement {

    @Id
    @GeneratedValue
    @Column(name = "engagement_id", nullable = false, updatable = false)
    private UUID engagementId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id", nullable = false)
    private EmployerCompany company;

    @Enumerated(EnumType.STRING)
    @Column(name = "engagement_type", nullable = false)
    private EmployerEngagementType engagementType;

    @Column(name = "context", length = 2000)
    private String context;

    @Column(name = "fee_tier_agreement_accepted", nullable = false)
    private boolean feeTierAgreementAccepted = false;

    @Column(name = "fee_tier_agreement_accepted_at")
    private LocalDateTime feeTierAgreementAcceptedAt;

    @Column(name = "first_placement_used", nullable = false)
    private boolean firstPlacementUsed = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "engagement_status", nullable = false)
    private EmployerEngagementStatus engagementStatus = EmployerEngagementStatus.PENDING_VERIFICATION;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // Approval audit
    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approved_by_user_id")
    private User approvedBy;

    @Column(name = "internal_note", length = 2000)
    private String internalNote;

    // Hiring free-trial period
    @Column(name = "trial_start_date")
    private LocalDate trialStartDate;

    @Column(name = "trial_end_date")
    private LocalDate trialEndDate;

    // Suspension audit
    @Column(name = "suspended_at")
    private LocalDateTime suspendedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "suspended_by_user_id")
    private User suspendedBy;

    @Column(name = "suspension_reason", length = 1000)
    private String suspensionReason;

    // Reinstatement audit
    @Column(name = "reinstated_at")
    private LocalDateTime reinstatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reinstated_by_user_id")
    private User reinstatedBy;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
