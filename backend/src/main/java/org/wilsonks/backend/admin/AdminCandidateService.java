
package org.wilsonks.backend.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.domain.enums.ProfilePublicationStatus;
import org.wilsonks.backend.dto.CandidateDocumentResponse;
import org.wilsonks.backend.dto.CandidateResponse;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminCandidateService {

    private final CandidatesRepository candidatesRepo;
    private final CandidateDocumentRepository documentsRepo;

    @Transactional(readOnly = true)
    public CandidateResponse getCandidateProfile(UUID candidateId) {

        Candidate candidate = findCandidate(candidateId);

        CandidateDocumentResponse resume =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                                candidate.getUser().getUserId(),
                                DocumentType.RESUME
                        )
                        .map(CandidateDocumentResponse::of)
                        .orElse(null);

        return CandidateResponse.of(candidate, resume);
    }
    @Transactional(readOnly = true)
    public List<AdminCandidateResponse> getAllCandidates() {
        return candidatesRepo.findAll()
                .stream()
                .map(AdminCandidateResponse::of)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminCandidateResponse getCandidate(UUID candidateId) {
        Candidate candidate = findCandidate(candidateId);
        return AdminCandidateResponse.of(candidate);
    }

    @Transactional
    public AdminCandidateResponse unpublishCandidate(
            UUID candidateId,
            AdminUnpublishCandidateRequest request
    ) {
        if (request == null) {
            throw new IllegalArgumentException(
                    "Unpublish request is required."
            );
        }

        Candidate candidate = findCandidate(candidateId);

        candidate.setPublicationStatus(
                ProfilePublicationStatus.DRAFT
        );
        candidate.setUnpublishNote(request.note().trim());
        candidate.setUnpublishSection(request.section().trim());
        candidate.setUnpublishedAt(OffsetDateTime.now());
//        candidate.setPublishedAt(null);

        return AdminCandidateResponse.of(candidate);
    }

    private Candidate findCandidate(UUID candidateId) {
        return candidatesRepo.findById(candidateId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Candidate profile not found."
                        )
                );
    }
}
