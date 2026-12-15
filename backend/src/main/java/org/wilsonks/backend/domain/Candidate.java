
package org.wilsonks.backend.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.domain.Persistable;
import org.wilsonks.backend.domain.enums.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.*;

/*
 * For a shared-primary-key entity like Candidate, implementing
 * Persistable<UUID> lets Spring Data identify newly-created candidates
 * even though their IDs are already assigned.
 */
@Entity
@Table(name = "candidates")
@Getter
@Setter
@NoArgsConstructor
public class Candidate implements Persistable<UUID> {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "phone")
    private String phone;

    @Column(name = "candidate_code", unique = true, length = 40)
    private String candidateCode;

    // Origin metadata used by the Admin Directory. Existing historical rows may remain null.
    @Column(name = "candidate_source", length = 40)
    private String candidateSource;

    @Column(name = "referring_partner", length = 160)
    private String referringPartner;


    @Column(name = "whatsapp_phone")
    private String whatsappPhone;

    @Column(name = "whatsapp_same_as_phone")
    private Boolean whatsappSameAsPhone = false;

    @Column(name = "whatsapp_verified")
    private Boolean whatsappVerified = false;

    @Column(name = "city")
    private String city;

    @Column(name = "state_country")
    private String stateCountry;

    @Enumerated(EnumType.STRING)
    @Column(name = "non_employment_reason")
    private NonEmploymentReason nonEmploymentReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "job_search_status")
    private JobSearchStatus jobSearchStatus;

    @Column(name = "currently_employed")
    private Boolean currentlyEmployed;

    @Column(name = "last_working_date")
    private LocalDate lastWorkingDate;

    @Column(name = "ready_from_date")
    private LocalDate readyFromDate;

    @Column(name = "planned_sabbatical_start_date")
    private LocalDate plannedSabbaticalStartDate;

    // Serving notice is separate from the canonical employment situation.
    // The candidate remains employed until they explicitly confirm departure.
    @Column(name = "serving_notice")
    private Boolean servingNotice = false;

    @Column(name = "serving_notice_last_working_date")
    private LocalDate servingNoticeLastWorkingDate;

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<CandidateExperience> experiences = new ArrayList<>();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<CandidateEducation> education = new ArrayList<>();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<CandidateCertification> certifications = new ArrayList<>();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<CandidateAchievement> achievements = new ArrayList<>();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    private List<CandidateReference> references = new ArrayList<>();

    @Column(name = "desired_title")
    private String desiredTitle;

    // Career Direction
    @ManyToMany
    @JoinTable(
            name = "candidate_desired_functions",
            joinColumns = @JoinColumn(name = "candidate_user_id"),
            inverseJoinColumns = @JoinColumn(name = "function_tag_id"),
            uniqueConstraints = @UniqueConstraint(
                    name = "uk_candidate_desired_function",
                    columnNames = {"candidate_user_id", "function_tag_id"}
            )
    )
    private Set<FunctionTag> desiredFunctions = new HashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "desired_career_stage", length = 30)
    private CareerStage desiredCareerStage;

    @ElementCollection
    @CollectionTable(
            name = "candidate_behavior_tags",
            joinColumns = @JoinColumn(name = "candidate_user_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "behavior_tag", length = 100)
    private Set<BehaviorTag> behaviorTags = new HashSet<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "desired_management_preference", length = 30)
    private ManagementPreference desiredManagementPreference;

    @ElementCollection
    @CollectionTable(
            name = "candidate_desired_industries",
            joinColumns = @JoinColumn(name = "candidate_user_id")
    )
    @Column(name = "industry")
    private List<String> desiredIndustries = new ArrayList<>();

    @ElementCollection
    @CollectionTable(
            name = "candidate_desired_locations",
            joinColumns = @JoinColumn(name = "candidate_user_id")
    )
    @Column(name = "location")
    private List<String> desiredLocations = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "open_to_remote")
    private OpenToRemote openToRemote;

    @Column(name = "notice_period")
    private Integer noticePeriod;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_authorization")
    private WorkAuthorization workAuthorization;

    @ElementCollection
    @CollectionTable(
            name = "candidate_languages",
            joinColumns = @JoinColumn(name = "candidate_user_id")
    )
    @Column(name = "language")
    private List<String> languages = new ArrayList<>();

    @Column(name = "current_challenge")
    private String currentChallenge;

    @Column(name = "growth_aspiration")
    private String growthAspiration;

    @Column(name = "plain_language_pitch")
    private String plainLanguagePitch;

    @Column(name = "functional_area")
    private String functionalArea;

    @Enumerated(EnumType.STRING)
    @Column(name = "work_mode_preference")
    private WorkModePreference workModePreference;

    @Enumerated(EnumType.STRING)
    @Column(name = "relocation_preference")
    private RelocationPreference relocationPreference;

    @Column(name = "current_ctc", precision = 15, scale = 2)
    private BigDecimal currentCtc;

    @Column(name = "current_ctc_band")
    private String currentCtcBand;

    @Column(name = "expected_ctc", precision = 15, scale = 2)
    private BigDecimal expectedCtc;

    @Column(name = "expected_ctc_band")
    private String expectedCtcBand;

    @Enumerated(EnumType.STRING)
    @Column(name = "compensation_visibility")
    private CompensationVisibility compensationVisibility =
            CompensationVisibility.HIDDEN;

    // Employment Verification — Springboard internal/private

    @Column(name = "last_increment_letter_url")
    private String lastIncrementLetterUrl;

    @Column(name = "variable_pay_letter_url")
    private String variablePayLetterUrl;

    @Column(name = "relieving_letter_url")
    private String relievingLetterUrl;

    @Column(name = "other_supporting_document_url")
    private String otherSupportingDocumentUrl;

    // Verification contacts — private to Springboard

    @Column(name = "reporting_manager_name")
    private String reportingManagerName;

    @Column(name = "reporting_manager_phone")
    private String reportingManagerPhone;

    @Column(name = "reporting_manager_email")
    private String reportingManagerEmail;

    @Column(name = "hr_contact_name")
    private String hrContactName;

    @Column(name = "hr_contact_phone")
    private String hrContactPhone;

    @Column(name = "hr_contact_email")
    private String hrContactEmail;

    @Column(name = "hr_contact_bd_disclosure_acknowledged")
    private Boolean hrContactBdDisclosureAcknowledged;

    @Column(name = "hr_contact_bd_disclosure_acknowledged_at")
    private OffsetDateTime hrContactBdDisclosureAcknowledgedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_verification_status")
    private EmploymentVerificationStatus employmentVerificationStatus =
            EmploymentVerificationStatus.NOT_VERIFIED;

    @Column(name = "verification_triggered_at")
    private OffsetDateTime verificationTriggeredAt;

    @Column(name = "linkedin_url")
    private String linkedinUrl;

    @Column(name = "onboarding_completed_at")
    private OffsetDateTime onboardingCompletedAt;

    // Candidate Profile Visibility
    @Enumerated(EnumType.STRING)
    @Column(name = "visibility_mode", length = 20)
    private ProfileVisibilityMode visibilityMode = ProfileVisibilityMode.PRIVATE;

    @Column(name = "visibility_configured_at")
    private OffsetDateTime visibilityConfiguredAt;

    @OneToOne(
            mappedBy = "candidate",
            cascade = CascadeType.ALL,
            orphanRemoval = true,
            fetch = FetchType.LAZY
    )
    private CandidateIntent intent;


    // Candidate Profile Publication

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", length = 20, nullable = false)
    private ProfilePublicationStatus publicationStatus =
            ProfilePublicationStatus.DRAFT;

    @Column(name = "unpublish_note", length = 1000)
    private String unpublishNote;

    @Column(name = "unpublish_section", length = 100)
    private String unpublishSection;

    @Column(name = "unpublished_at")
    private OffsetDateTime unpublishedAt;

    @Column(name = "published_at")
    private OffsetDateTime publishedAt;

    @Transient
    private boolean newEntity = true;

    @Override
    public UUID getId() {
        return userId;
    }

    @Override
    public boolean isNew() {
        return newEntity;
    }

    @PrePersist
    private void initializeDirectoryMetadata() {
        if ((candidateCode == null || candidateCode.isBlank()) && userId != null) {
            candidateCode = "SB-CAN-" + userId.toString()
                    .replace("-", "").substring(0, 16).toUpperCase();
        }
        if (candidateSource == null || candidateSource.isBlank()) {
            candidateSource = "SELF_REGISTRATION";
        }
    }

    @PostPersist
    @PostLoad
    private void markNotNew() {
        this.newEntity = false;
    }
}
