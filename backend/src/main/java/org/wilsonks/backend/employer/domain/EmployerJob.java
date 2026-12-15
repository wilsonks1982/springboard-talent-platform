
package org.wilsonks.backend.employer.domain;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.wilsonks.backend.employer.domain.enums.EmployerJobClosedBy;
import org.wilsonks.backend.employer.domain.enums.EmployerJobStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerWorkMode;

import org.wilsonks.backend.domain.FunctionTag;
import org.wilsonks.backend.domain.SkillTag;
import org.wilsonks.backend.domain.enums.WorkAuthorization;

import org.wilsonks.backend.domain.enums.CareerStage;
import org.wilsonks.backend.domain.enums.BehaviorTag;

import java.util.HashSet;
import java.util.Set;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "employer_jobs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployerJob {

    @Id
    @GeneratedValue
    @Column(name = "job_id", nullable = false, updatable = false)
    private UUID jobId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "engagement_id", nullable = false)
    private EmployerEngagement engagement;

    // Job details

    @Column(name = "job_title", nullable = false, length = 255)
    private String jobTitle;

    @Column(name = "role_description", nullable = false, columnDefinition = "TEXT")
    private String roleDescription;

    @Column(name = "qualifications_needed", nullable = false, columnDefinition = "TEXT")
    private String qualificationsNeeded;

    // Compensation

    @Column(name = "compensation_min", nullable = false, precision = 15, scale = 2)
    private BigDecimal compensationMin;

    @Column(name = "compensation_max", nullable = false, precision = 15, scale = 2)
    private BigDecimal compensationMax;

    @ElementCollection
    @CollectionTable(
            name = "employer_job_benefits",
            joinColumns = @JoinColumn(name = "job_id")
    )
    @Column(name = "benefit", length = 255)
    private List<String> benefitsOffered = new ArrayList<>();

    // Job location and work arrangement

    @Column(name = "job_location", length = 255)
    private String jobLocation;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_mode", length = 20)
    private EmployerWorkMode workMode;


    // Screening criteria

    @Column(name = "minimum_years_experience")
    private Integer minimumYearsExperience;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "required_function_id")
    private FunctionTag requiredFunction;

    @ManyToMany
    @JoinTable(
            name = "employer_job_required_skills",
            joinColumns = @JoinColumn(name = "job_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_tag_id"),
            uniqueConstraints = @UniqueConstraint(
                    name = "uk_employer_job_required_skill",
                    columnNames = {"job_id", "skill_tag_id"}
            )
    )
    private Set<SkillTag> mustHaveSkills = new HashSet<>();

    @ElementCollection
    @CollectionTable(
            name = "employer_job_required_behaviors",
            joinColumns = @JoinColumn(name = "job_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "behavior_tag", length = 100)
    private List<BehaviorTag> requiredBehaviors = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "required_career_stage", length = 30)
    private CareerStage requiredCareerStage;

    @Enumerated(EnumType.STRING)
    @Column(name = "required_work_authorization", length = 30)
    private WorkAuthorization requiredWorkAuthorization;


    // Job lifecycle

    @Enumerated(EnumType.STRING)
    @Column(name = "job_status", nullable = false, length = 20)
    private EmployerJobStatus jobStatus = EmployerJobStatus.DRAFT;

    @Enumerated(EnumType.STRING)
    @Column(name = "closed_by", length = 20)
    private EmployerJobClosedBy closedBy;

    @Column(name = "closed_by_email", length = 255)
    private String closedByEmail;

    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    @Column(name = "closure_reason", length = 1000)
    private String closureReason;

    // Timestamps

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) {
            createdAt = now;
        }

        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
