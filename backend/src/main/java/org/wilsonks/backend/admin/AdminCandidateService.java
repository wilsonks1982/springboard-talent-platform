package org.wilsonks.backend.admin;

import jakarta.persistence.criteria.Path;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.CandidateDocument;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.domain.enums.ProfilePublicationStatus;
import org.wilsonks.backend.dto.CandidateDocumentResponse;
import org.wilsonks.backend.dto.CandidateResponse;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;
import org.wilsonks.backend.service.DocumentStorageService;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import java.io.IOException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminCandidateService {

    private final CandidatesRepository candidatesRepo;
    private final CandidateDocumentRepository documentsRepo;
    private final DocumentStorageService storageService;

    /** Legacy endpoint retained for the existing Candidate Management screen. */
    @Transactional(readOnly = true)
    public List<AdminCandidateResponse> getAllCandidates() {
        return candidatesRepo.findAll(Sort.by(Sort.Direction.DESC, "user.createdAt"))
                .stream()
                .map(candidate -> AdminCandidateResponse.of(
                        candidate, calculateCompletion(candidate)))
                .toList();
    }

    /** Directory endpoint: database filtering and pagination, 25 rows by default. */
    @Transactional(readOnly = true)
    public Page<AdminCandidateResponse> searchDirectory(
            AdminCandidateDirectoryFilter filter,
            int page,
            int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(
                safePage,
                safeSize,
                Sort.by(Sort.Direction.DESC, "user.createdAt")
        );

        Specification<Candidate> specification = buildDirectorySpecification(filter);
        return candidatesRepo.findAll(specification, pageable)
                .map(candidate -> AdminCandidateResponse.of(
                        candidate, calculateCompletion(candidate)));
    }

    @Transactional(readOnly = true)
    public AdminCandidateResponse getCandidate(UUID candidateId) {
        Candidate candidate = findCandidate(candidateId);
        return AdminCandidateResponse.of(candidate, calculateCompletion(candidate));
    }

    @Transactional(readOnly = true)
    public CandidateResponse getCandidateProfile(UUID candidateId) {
        Candidate candidate = findCandidate(candidateId);

        CandidateDocumentResponse resume = documentsRepo
                .findByCandidateUserIdAndDocumentType(
                        candidate.getUser().getUserId(), DocumentType.RESUME)
                .map(CandidateDocumentResponse::of)
                .orElse(null);

        return CandidateResponse.of(candidate, resume);
    }

    @Transactional(readOnly = true)
    public Resource downloadResume(UUID candidateId) throws IOException {
        Candidate candidate = findCandidate(candidateId);

        CandidateDocument document = documentsRepo
                .findByCandidateUserIdAndDocumentType(
                        candidate.getUser().getUserId(), DocumentType.RESUME)
                .orElseThrow(() -> new IllegalArgumentException("Candidate resume not found."));

        return storageService.load(document.getStorageKey());
    }

    @Transactional
    public AdminCandidateResponse unpublishCandidate(
            UUID candidateId,
            AdminUnpublishCandidateRequest request
    ) {
        if (request == null) {
            throw new IllegalArgumentException("Unpublish request is required.");
        }
        Candidate candidate = findCandidate(candidateId);
        candidate.setPublicationStatus(ProfilePublicationStatus.DRAFT);
        candidate.setUnpublishNote(request.note().trim());
        candidate.setUnpublishSection(request.section().trim());
        candidate.setUnpublishedAt(OffsetDateTime.now());
        return AdminCandidateResponse.of(candidate, calculateCompletion(candidate));
    }


    private Specification<Candidate> buildDirectorySpecification(
            AdminCandidateDirectoryFilter filter
    ) {
        Specification<Candidate> spec = (root, query, cb) -> cb.conjunction();

        if (filter == null) {
            return spec;
        }

        // Search by name, email, phone, candidate code, city or exact UUID.
        if (hasText(filter.q())) {
            String searchText = filter.q().trim();
            String pattern = "%" + searchText.toLowerCase(Locale.ROOT) + "%";

            // Parse UUID separately. Never apply LOWER() to a UUID column.
            UUID candidateId = null;
            try {
                candidateId = UUID.fromString(searchText);
            } catch (IllegalArgumentException ignored) {
                // Normal text search; candidate ID matching is skipped.
            }

            final UUID exactCandidateId = candidateId;

            spec = spec.and((root, query, cb) -> {
                Join<Candidate, User> user =
                        root.join("user", JoinType.LEFT);

                List<jakarta.persistence.criteria.Predicate> searchPredicates =
                        new java.util.ArrayList<>();

                searchPredicates.add(
                        cb.like(cb.lower(root.get("fullName")), pattern)
                );

                searchPredicates.add(
                        cb.like(cb.lower(user.get("email")), pattern)
                );

                searchPredicates.add(
                        cb.like(cb.lower(root.get("phone")), pattern)
                );

                searchPredicates.add(
                        cb.like(cb.lower(root.get("candidateCode")), pattern)
                );

                searchPredicates.add(
                        cb.like(cb.lower(root.get("city")), pattern)
                );

                if (exactCandidateId != null) {
                    searchPredicates.add(
                            cb.equal(root.get("userId"), exactCandidateId)
                    );
                }

                return cb.or(
                        searchPredicates.toArray(
                                new jakarta.persistence.criteria.Predicate[0]
                        )
                );
            });
        }

        // Publication status
        if (hasText(filter.publicationStatus())) {
            String value = filter.publicationStatus()
                    .trim().toUpperCase(Locale.ROOT);

            spec = spec.and((root, query, cb) ->
                    cb.equal(
                            cb.upper(root.get("publicationStatus").as(String.class)),
                            value
                    )
            );
        }

        // Employment verification status
        if (hasText(filter.employmentVerificationStatus())) {
            String value = filter.employmentVerificationStatus()
                    .trim().toUpperCase(Locale.ROOT);

            spec = spec.and((root, query, cb) ->
                    cb.equal(
                            cb.upper(root.get("employmentVerificationStatus").as(String.class)),
                            value
                    )
            );
        }

        // Profile visibility
        if (hasText(filter.profileVisibility())) {
            String value = filter.profileVisibility()
                    .trim().toUpperCase(Locale.ROOT);

            spec = spec.and((root, query, cb) ->
                    cb.equal(
                            cb.upper(root.get("visibilityMode").as(String.class)),
                            value
                    )
            );
        }

        // Candidate source
        if (hasText(filter.source())) {
            String value = filter.source()
                    .trim().toUpperCase(Locale.ROOT);

            spec = spec.and((root, query, cb) ->
                    cb.equal(
                            cb.upper(root.get("candidateSource").as(String.class)),
                            value
                    )
            );
        }

        // Referring partner
        if (hasText(filter.referringPartner())) {
            String pattern = "%"
                    + filter.referringPartner().trim().toLowerCase(Locale.ROOT)
                    + "%";

            spec = spec.and((root, query, cb) ->
                    cb.like(cb.lower(root.get("referringPartner")), pattern)
            );
        }

        // Registration date range
        if (filter.registeredFrom() != null
                || filter.registeredTo() != null) {

            spec = spec.and((root, query, cb) -> {
                Join<Candidate, User> user =
                        root.join("user", JoinType.LEFT);

                // createdAt belongs to User, not Candidate.
                Path<OffsetDateTime> createdAt =
                        user.<OffsetDateTime>get("createdAt");

                List<jakarta.persistence.criteria.Predicate> predicates =
                        new java.util.ArrayList<>();

                if (filter.registeredFrom() != null) {
                    OffsetDateTime from = filter.registeredFrom()
                            .atStartOfDay()
                            .atOffset(ZoneOffset.UTC);

                    predicates.add(
                            cb.greaterThanOrEqualTo(createdAt, from)
                    );
                }

                if (filter.registeredTo() != null) {
                    OffsetDateTime untilExclusive = filter.registeredTo()
                            .plusDays(1)
                            .atStartOfDay()
                            .atOffset(ZoneOffset.UTC);

                    predicates.add(
                            cb.lessThan(createdAt, untilExclusive)
                    );
                }

                return cb.and(
                        predicates.toArray(
                                new jakarta.persistence.criteria.Predicate[0]
                        )
                );
            });
        }

        return spec;
    }

    /**
     * Completion is the percentage of seven profile sections present:
     * basic information, professional snapshot, experience, education,
     * certifications, career preferences, and resume.
     */
    private int calculateCompletion(Candidate candidate) {
        int completed = 0;
        int total = 7;

        if (hasText(candidate.getFullName())
                && candidate.getUser() != null
                && hasText(candidate.getUser().getEmail())
                && hasText(candidate.getPhone())
                && hasText(candidate.getCity())) completed++;

        if (hasText(candidate.getDesiredTitle())
                || hasText(candidate.getFunctionalArea())
                || hasText(candidate.getPlainLanguagePitch())) completed++;

        if (candidate.getExperiences() != null && !candidate.getExperiences().isEmpty()) completed++;
        if (candidate.getEducation() != null && !candidate.getEducation().isEmpty()) completed++;
        if (candidate.getCertifications() != null && !candidate.getCertifications().isEmpty()) completed++;

        if ((candidate.getDesiredIndustries() != null && !candidate.getDesiredIndustries().isEmpty())
                || (candidate.getDesiredLocations() != null && !candidate.getDesiredLocations().isEmpty())
                || candidate.getOpenToRemote() != null
                || candidate.getWorkAuthorization() != null) completed++;

        boolean hasResume = documentsRepo
                .findByCandidateUserIdAndDocumentType(candidate.getUserId(), DocumentType.RESUME)
                .isPresent();
        if (hasResume) completed++;

        return Math.round((completed * 100.0f) / total);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private Candidate findCandidate(UUID candidateId) {
        return candidatesRepo.findById(candidateId)
                .orElseThrow(() -> new IllegalArgumentException("Candidate profile not found."));
    }
}
