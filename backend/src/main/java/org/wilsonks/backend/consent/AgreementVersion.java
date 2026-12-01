package org.wilsonks.backend.consent;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "agreement_versions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_agreement_type_version",
                        columnNames = {"agreement_type", "version"}
                )
        }
)
@Getter
@Setter
public class AgreementVersion {

    @Id
    @Column(name = "agreement_version_id")
    private UUID agreementVersionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "agreement_type", nullable = false, length = 50)
    private ConsentType agreementType;

    @Column(nullable = false, length = 30)
    private String version;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, length = 1000)
    private String summary;

    @Column(name = "full_text", nullable = false, columnDefinition = "TEXT")
    private String fullText;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AgreementStatus status = AgreementStatus.DRAFT;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "published_at")
    private Instant publishedAt;

    @PrePersist
    void onCreate() {
        if (agreementVersionId == null) {
            agreementVersionId = UUID.randomUUID();
        }

        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
