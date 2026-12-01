
package org.wilsonks.backend.consent;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.wilsonks.backend.domain.User;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "consents")
@Getter
@Setter
public class Consent {

    @Id
    @Column(name = "consent_id")
    private UUID consentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "document_type", nullable = false)
    private ConsentType documentType;

    @Column(name = "document_version", nullable = false)
    private String documentVersion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agreement_version_id")
    private AgreementVersion agreementVersion;

    @Column(nullable = false)
    private String jurisdiction;

    @Column(name = "accepted_at", nullable = false)
    private Instant acceptedAt;

    @Column(name = "ip_address")
    private String ipAddress;

    @PrePersist
    void create() {
        if (consentId == null) {
            consentId = UUID.randomUUID();
        }

        if (acceptedAt == null) {
            acceptedAt = Instant.now();
        }
    }
}