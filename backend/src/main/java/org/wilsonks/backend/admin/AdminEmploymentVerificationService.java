package org.wilsonks.backend.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.CandidateDocument;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.domain.enums.EmploymentVerificationStatus;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;
import org.wilsonks.backend.service.DocumentStorageService;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminEmploymentVerificationService {

    private final CandidatesRepository candidatesRepository;
    private final CandidateDocumentRepository documentsRepository;
    private final DocumentStorageService storageService;

    @Transactional(readOnly = true)
    public List<AdminEmploymentVerificationSummaryResponse> getPendingVerifications() {
        return candidatesRepository
                .findByEmploymentVerificationStatusOrderByVerificationTriggeredAtAsc(
                        EmploymentVerificationStatus.PENDING)
                .stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminEmploymentVerificationResponse getVerification(UUID candidateId) {
        Candidate candidate = findCandidate(candidateId);
        if (candidate.getEmploymentVerificationStatus() != EmploymentVerificationStatus.PENDING) {
            throw new IllegalStateException("This candidate does not have a pending employment verification.");
        }
        return toResponse(candidate);
    }

    @Transactional(readOnly = true)
    public Resource loadDocument(UUID candidateId, DocumentType documentType) throws IOException {
        validateEmploymentDocumentType(documentType);
        Candidate candidate = findCandidate(candidateId);
        if (candidate.getEmploymentVerificationStatus() != EmploymentVerificationStatus.PENDING) {
            throw new IllegalStateException("Documents are available here only for pending verifications.");
        }
        CandidateDocument document = documentsRepository
                .findByCandidateUserIdAndDocumentType(candidateId, documentType)
                .orElseThrow(() -> new IllegalArgumentException("Requested verification document was not found."));
        return storageService.load(document.getStorageKey());
    }

    @Transactional
    public AdminEmploymentVerificationResponse markVerified(UUID candidateId) {
        Candidate candidate = findCandidate(candidateId);
        if (candidate.getEmploymentVerificationStatus() != EmploymentVerificationStatus.PENDING) {
            throw new IllegalStateException("Only pending employment verifications can be marked as verified.");
        }

        boolean hasLastIncrement = documentsRepository
                .findByCandidateUserIdAndDocumentType(candidateId, DocumentType.LAST_INCREMENT_LETTER)
                .isPresent();
        boolean hasVariablePay = documentsRepository
                .findByCandidateUserIdAndDocumentType(candidateId, DocumentType.VARIABLE_PAY_LETTER)
                .isPresent();
        if (!hasLastIncrement || !hasVariablePay) {
            throw new IllegalStateException("The required Last Increment Letter and Variable Pay Letter must be present before approval.");
        }

        candidate.setEmploymentVerificationStatus(EmploymentVerificationStatus.VERIFIED);
        Candidate saved = candidatesRepository.save(candidate);
        return toResponse(saved);
    }

    private AdminEmploymentVerificationSummaryResponse toSummaryResponse(Candidate candidate) {
        UUID candidateId = candidate.getUserId();
        CandidateDocument lastIncrement = getDocument(candidateId, DocumentType.LAST_INCREMENT_LETTER);
        CandidateDocument variablePay = getDocument(candidateId, DocumentType.VARIABLE_PAY_LETTER);
        CandidateDocument relieving = getDocument(candidateId, DocumentType.RELIEVING_LETTER);
        return AdminEmploymentVerificationSummaryResponse.of(candidate, lastIncrement, variablePay, relieving);
    }

    private AdminEmploymentVerificationResponse toResponse(Candidate candidate) {
        UUID candidateId = candidate.getUserId();
        CandidateDocument lastIncrement = getDocument(candidateId, DocumentType.LAST_INCREMENT_LETTER);
        CandidateDocument variablePay = getDocument(candidateId, DocumentType.VARIABLE_PAY_LETTER);
        CandidateDocument relieving = getDocument(candidateId, DocumentType.RELIEVING_LETTER);
        return AdminEmploymentVerificationResponse.of(candidate, lastIncrement, variablePay, relieving);
    }

    private CandidateDocument getDocument(UUID candidateId, DocumentType type) {
        return documentsRepository.findByCandidateUserIdAndDocumentType(candidateId, type).orElse(null);
    }

    private Candidate findCandidate(UUID candidateId) {
        return candidatesRepository.findById(candidateId)
                .orElseThrow(() -> new IllegalArgumentException("Candidate profile not found."));
    }

    private void validateEmploymentDocumentType(DocumentType type) {
        if (type != DocumentType.LAST_INCREMENT_LETTER
                && type != DocumentType.VARIABLE_PAY_LETTER
                && type != DocumentType.RELIEVING_LETTER) {
            throw new IllegalArgumentException("Unsupported employment verification document type.");
        }
    }
}
