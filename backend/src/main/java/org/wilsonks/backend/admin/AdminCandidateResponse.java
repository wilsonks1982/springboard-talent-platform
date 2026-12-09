package org.wilsonks.backend.admin;

import org.wilsonks.backend.domain.Candidate;

import java.time.OffsetDateTime;
import java.util.UUID;

public record AdminCandidateResponse(
        UUID candidateId,
        String candidateCode,
        String fullName,
        String email,
        String phone,
        String city,
        String publicationStatus,
        String employmentVerificationStatus,
        String profileVisibility,
        OffsetDateTime registeredAt,
        String source,
        String referringPartner,
        Integer completionPercentage,
        String unpublishNote,
        String unpublishSection,
        OffsetDateTime publishedAt,
        OffsetDateTime unpublishedAt
) {
    public static AdminCandidateResponse of(Candidate candidate) {
        return of(candidate, null);
    }

    public static AdminCandidateResponse of(Candidate candidate, Integer completionPercentage) {
        String candidateCode = candidate.getCandidateCode();
        if (candidateCode == null || candidateCode.isBlank()) {
            candidateCode = candidate.getUserId() == null
                    ? null
                    : "SB-CAN-" + candidate.getUserId().toString()
                    .replace("-", "").substring(0, 16).toUpperCase();
        }

        return new AdminCandidateResponse(
                candidate.getUserId(),
                candidateCode,
                candidate.getFullName(),
                candidate.getUser() != null ? candidate.getUser().getEmail() : null,
                candidate.getPhone(),
                candidate.getCity(),
                candidate.getPublicationStatus() != null
                        ? candidate.getPublicationStatus().name() : "DRAFT",
                candidate.getEmploymentVerificationStatus() != null
                        ? candidate.getEmploymentVerificationStatus().name() : "NOT_VERIFIED",
                candidate.getVisibilityMode() != null
                        ? candidate.getVisibilityMode().name() : "PRIVATE",
                candidate.getUser() != null ? candidate.getUser().getCreatedAt() : null,
                candidate.getCandidateSource(),
                candidate.getReferringPartner(),
                completionPercentage,
                candidate.getUnpublishNote(),
                candidate.getUnpublishSection(),
                candidate.getPublishedAt(),
                candidate.getUnpublishedAt()
        );
    }
}
