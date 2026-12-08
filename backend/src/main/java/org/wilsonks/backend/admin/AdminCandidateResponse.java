package org.wilsonks.backend.admin;

import org.wilsonks.backend.domain.Candidate;

import java.time.OffsetDateTime;
import java.util.UUID;

public record AdminCandidateResponse(
        UUID candidateId,
        String fullName,
        String email,
        String phone,
        String publicationStatus,
        String unpublishNote,
        String unpublishSection,
        OffsetDateTime publishedAt,
        OffsetDateTime unpublishedAt
) {

    public static AdminCandidateResponse of(Candidate candidate) {

        return new AdminCandidateResponse(
                candidate.getUserId(),
                candidate.getFullName(),
                candidate.getUser().getEmail(),
                candidate.getPhone(),
                candidate.getPublicationStatus() != null
                        ? candidate.getPublicationStatus().name()
                        : "DRAFT",
                candidate.getUnpublishNote(),
                candidate.getUnpublishSection(),
                candidate.getPublishedAt(),
                candidate.getUnpublishedAt()
        );
    }
}
