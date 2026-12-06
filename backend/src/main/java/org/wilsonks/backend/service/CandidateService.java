package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.dto.CandidateDocumentResponse;
import org.wilsonks.backend.dto.CandidateResponse;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;
import org.wilsonks.backend.domain.enums.ProfileVisibilityMode;
import org.wilsonks.backend.dto.requests.ProfileVisibilityRequest;
import org.wilsonks.backend.dto.responses.ProfileVisibilityResponse;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private final CandidatesRepository candidatesRepo;
    private final CandidateDocumentRepository documentsRepo;

    @Transactional(readOnly = true)
    public CandidateResponse getMyProfile(UUID userId) {
        Candidate candidate = candidatesRepo.findById(userId).orElseThrow(() -> new IllegalArgumentException("Candidate profile not found."));

        CandidateDocumentResponse resume =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                                candidate.getUser().getUserId(),
                                DocumentType.RESUME)
                        .map(CandidateDocumentResponse::of)
                        .orElse(null);

        return CandidateResponse.of(candidate, resume);
    }

    @Transactional(readOnly = true)
    public Candidate getCandidateByUserId(UUID userId) {
        return candidatesRepo.findById(userId).orElseThrow(() -> new IllegalArgumentException("Candidate profile not found."));
    }

    @Transactional(readOnly = true)
    public ProfileVisibilityResponse getMyVisibility(UUID userId) {

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found.")
                );

        ProfileVisibilityMode visibilityMode =
                candidate.getVisibilityMode() != null
                        ? candidate.getVisibilityMode()
                        : ProfileVisibilityMode.PRIVATE;

        return new ProfileVisibilityResponse(
                visibilityMode,
                candidate.getVisibilityConfiguredAt()
        );
    }

    @Transactional
    public ProfileVisibilityResponse updateMyVisibility(
            UUID userId,
            ProfileVisibilityRequest request
    ) {

        if (request == null || request.visibilityMode() == null) {
            throw new IllegalArgumentException(
                    "Visibility mode is required."
            );
        }

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found.")
                );

        candidate.setVisibilityMode(request.visibilityMode());
        candidate.setVisibilityConfiguredAt(OffsetDateTime.now());

        return new ProfileVisibilityResponse(
                candidate.getVisibilityMode(),
                candidate.getVisibilityConfiguredAt()
        );
    }
}