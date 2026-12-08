package org.wilsonks.backend.admin;

import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.CandidateDocument;
import org.wilsonks.backend.domain.enums.EmploymentVerificationStatus;
import org.wilsonks.backend.dto.CandidateDocumentResponse;

import java.time.OffsetDateTime;
import java.util.UUID;

public record AdminEmploymentVerificationResponse(
        UUID candidateId,
        String fullName,
        String email,
        String phone,
        String city,
        String employmentSituation,
        EmploymentVerificationStatus employmentVerificationStatus,
        OffsetDateTime verificationTriggeredAt,
        CandidateDocumentResponse lastIncrementLetter,
        CandidateDocumentResponse variablePayLetter,
        CandidateDocumentResponse relievingLetter,
        String reportingManagerName,
        String reportingManagerPhone,
        String reportingManagerEmail,
        String hrContactName,
        String hrContactPhone,
        String hrContactEmail,
        Boolean hrContactBdDisclosureAcknowledged,
        OffsetDateTime hrContactBdDisclosureAcknowledgedAt
) {
    public static AdminEmploymentVerificationResponse of(
            Candidate candidate,
            CandidateDocument lastIncrement,
            CandidateDocument variablePay,
            CandidateDocument relieving
    ) {
        return new AdminEmploymentVerificationResponse(
                candidate.getUserId(),
                candidate.getFullName(),
                candidate.getUser() != null ? candidate.getUser().getEmail() : null,
                candidate.getPhone(),
                candidate.getCity(),
                candidate.getUser() != null && candidate.getUser().getEmploymentSituation() != null
                        ? candidate.getUser().getEmploymentSituation().name() : null,
                candidate.getEmploymentVerificationStatus(),
                candidate.getVerificationTriggeredAt(),
                lastIncrement != null ? CandidateDocumentResponse.of(lastIncrement) : null,
                variablePay != null ? CandidateDocumentResponse.of(variablePay) : null,
                relieving != null ? CandidateDocumentResponse.of(relieving) : null,
                candidate.getReportingManagerName(),
                candidate.getReportingManagerPhone(),
                candidate.getReportingManagerEmail(),
                candidate.getHrContactName(),
                candidate.getHrContactPhone(),
                candidate.getHrContactEmail(),
                candidate.getHrContactBdDisclosureAcknowledged(),
                candidate.getHrContactBdDisclosureAcknowledgedAt()
        );
    }
}
