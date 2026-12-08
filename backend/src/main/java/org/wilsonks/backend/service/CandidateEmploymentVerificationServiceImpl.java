
package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.EmploymentVerificationStatus;
import org.wilsonks.backend.dto.CandidateDocumentResponse;
import org.wilsonks.backend.dto.requests.CandidateEmploymentVerificationRequest;
import org.wilsonks.backend.dto.responses.CandidateEmploymentVerificationResponse;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CandidateEmploymentVerificationServiceImpl
        implements CandidateEmploymentVerificationService {

    private final CandidatesRepository candidateRepository;
    private final CandidateDocumentRepository documentsRepo;

    @Transactional(readOnly = true)
    public Candidate getCandidate(UUID userId) {
        return candidateRepository.findByUserUserId(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateEmploymentVerificationResponse get(Candidate candidate) {
        return buildResponse(candidate);
    }

    @Override
    public CandidateEmploymentVerificationResponse update(
            Candidate candidate,
            CandidateEmploymentVerificationRequest request
    ) {
        candidate.setReportingManagerName(request.reportingManagerName());
        candidate.setReportingManagerPhone(request.reportingManagerPhone());
        candidate.setReportingManagerEmail(request.reportingManagerEmail());

        candidate.setHrContactName(request.hrContactName());
        candidate.setHrContactPhone(request.hrContactPhone());
        candidate.setHrContactEmail(request.hrContactEmail());

        updateDisclosure(candidate, request);

        if (candidate.getEmploymentVerificationStatus() == null) {
            candidate.setEmploymentVerificationStatus(
                    EmploymentVerificationStatus.NOT_VERIFIED
            );
        }

        Candidate saved = candidateRepository.save(candidate);

        return buildResponse(saved);
    }

    @Override
    public CandidateEmploymentVerificationResponse triggerVerification(
            Candidate candidate
    ) {
        UUID candidateId = candidate.getUser().getUserId();

        // Both documents are mandatory.
        validateRequiredDocument(
                candidateId,
                DocumentType.LAST_INCREMENT_LETTER,
                "Please upload your Last Increment Letter before submitting verification."
        );

        validateRequiredDocument(
                candidateId,
                DocumentType.VARIABLE_PAY_LETTER,
                "Please upload your Variable Pay Letter before submitting verification."
        );

        // Preserve the existing one-time trigger behavior.
        if (candidate.getVerificationTriggeredAt() == null) {
            candidate.setVerificationTriggeredAt(OffsetDateTime.now());
            candidate.setEmploymentVerificationStatus(
                    EmploymentVerificationStatus.PENDING
            );

            candidateRepository.save(candidate);
        }

        return get(candidate);
    }

    private void validateRequiredDocument(
            UUID candidateId,
            DocumentType documentType,
            String errorMessage
    ) {
        if (documentsRepo
                .findByCandidateUserIdAndDocumentType(candidateId, documentType)
                .isEmpty()) {
            throw new IllegalStateException(errorMessage);
        }
    }

    private CandidateEmploymentVerificationResponse buildResponse(
            Candidate candidate
    ) {
        UUID candidateId = candidate.getUser().getUserId();

        CandidateDocumentResponse lastIncrementLetter =
                getDocumentResponse(
                        candidateId,
                        DocumentType.LAST_INCREMENT_LETTER
                );

        CandidateDocumentResponse variablePayLetter =
                getDocumentResponse(
                        candidateId,
                        DocumentType.VARIABLE_PAY_LETTER
                );

        boolean canShowRelievingLetter =
                candidate.getUser().getEmploymentSituation()
                        == EmploymentSituation.IMPACTED_BY_LAYOFF
                        || candidate.getUser().getEmploymentSituation()
                        == EmploymentSituation.ON_SABBATICAL;

        CandidateDocumentResponse relievingLetter =
                canShowRelievingLetter
                        ? getDocumentResponse(
                        candidateId,
                        DocumentType.RELIEVING_LETTER
                )
                        : null;

        return CandidateEmploymentVerificationResponse.of(
                candidate,
                lastIncrementLetter,
                variablePayLetter,
                relievingLetter
        );
    }

    private CandidateDocumentResponse getDocumentResponse(
            UUID candidateId,
            DocumentType documentType
    ) {
        return documentsRepo
                .findByCandidateUserIdAndDocumentType(candidateId, documentType)
                .map(CandidateDocumentResponse::of)
                .orElse(null);
    }

    private void updateDisclosure(
            Candidate candidate,
            CandidateEmploymentVerificationRequest request
    ) {
        boolean contactProvided =
                hasText(request.reportingManagerName())
                        || hasText(request.reportingManagerPhone())
                        || hasText(request.reportingManagerEmail())
                        || hasText(request.hrContactName())
                        || hasText(request.hrContactPhone())
                        || hasText(request.hrContactEmail());

        if (!contactProvided) {
            candidate.setHrContactBdDisclosureAcknowledged(null);
            candidate.setHrContactBdDisclosureAcknowledgedAt(null);
            return;
        }

        candidate.setHrContactBdDisclosureAcknowledged(true);

        if (candidate.getHrContactBdDisclosureAcknowledgedAt() == null) {
            candidate.setHrContactBdDisclosureAcknowledgedAt(
                    OffsetDateTime.now()
            );
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
