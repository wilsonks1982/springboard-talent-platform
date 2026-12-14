package org.wilsonks.backend.employer.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.*;
import org.wilsonks.backend.domain.enums.*;
import org.wilsonks.backend.employer.domain.EmployerEngagement;
import org.wilsonks.backend.employer.domain.EmployerMembership;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;
import org.wilsonks.backend.employer.dto.EmployerCandidatePoolResult;
import org.wilsonks.backend.employer.repository.EmployerEngagementRepository;
import org.wilsonks.backend.employer.repository.EmployerMembershipRepository;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployerCandidatePoolService {

    private static final int DEFAULT_PAGE_SIZE = 25;
    private static final int MAX_PAGE_SIZE = 100;

    private final CandidatesRepository candidatesRepository;
    private final EmployerMembershipRepository membershipRepository;
    private final EmployerEngagementRepository engagementRepository;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public Page<EmployerCandidatePoolResult> search(
            UUID userId,
            UUID engagementId,
            String q,
            String location,
            String desiredTitle,
            Integer noticePeriodMax,
            String sort,
            int page,
            int size
    ) {
        validateEmployerAccess(userId, engagementId);

        int safePage = Math.max(page, 0);
        int safeSize = size <= 0
                ? DEFAULT_PAGE_SIZE
                : Math.min(size, MAX_PAGE_SIZE);

        Sort pageableSort = "NOTICE_PERIOD".equalsIgnoreCase(sort)
                ? Sort.by(
                Sort.Order.asc("noticePeriod").nullsLast(),
                Sort.Order.desc("publishedAt")
        )
                : Sort.by(Sort.Order.desc("publishedAt"));

        Pageable pageable = PageRequest.of(
                safePage,
                safeSize,
                pageableSort
        );

        Specification<Candidate> specification =
                publishedProfilesOnly()
                        .and(matchesText(q))
                        .and(matchesLocation(location))
                        .and(matchesDesiredTitle(desiredTitle))
                        .and(matchesNoticePeriod(noticePeriodMax));

        Page<Candidate> candidates =
                candidatesRepository.findAll(specification, pageable);

        return candidates.map(this::toEmployerResult);
    }

    private void validateEmployerAccess(
            UUID userId,
            UUID engagementId
    ) {
        EmployerMembership membership = membershipRepository
                .findByUserUserId(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employer membership not found."
                        ));

        if (!membership.isActive()) {
            throw new IllegalStateException(
                    "Employer membership is inactive."
            );
        }

        if (membership.getCompany() == null) {
            throw new IllegalStateException(
                    "Employer company is not associated with this membership."
            );
        }

        EmployerEngagement engagement = engagementRepository
                .findByEngagementId(engagementId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Engagement not found."
                        ));

        if (!engagement.getCompany().getCompanyId()
                .equals(membership.getCompany().getCompanyId())) {
            throw new IllegalStateException(
                    "This engagement does not belong to your company."
            );
        }

        if (engagement.getEngagementType()
                != EmployerEngagementType.HIRING_TALENT_SEARCH) {
            throw new IllegalStateException(
                    "Candidate Pool is available only for Hiring & Talent Search."
            );
        }

        if (engagement.getEngagementStatus()
                != EmployerEngagementStatus.ACTIVE) {
            throw new IllegalStateException(
                    "The Hiring & Talent Search engagement must be active."
            );
        }
    }

    private Specification<Candidate> publishedProfilesOnly() {
        return (root, query, cb) -> cb.and(
                cb.equal(
                        root.get("publicationStatus"),
                        ProfilePublicationStatus.PUBLISHED
                ),
                cb.isNotNull(root.get("visibilityMode"))
        );
    }

    private Specification<Candidate> matchesText(String queryText) {
        return (root, query, cb) -> {
            if (queryText == null || queryText.isBlank()) {
                return cb.conjunction();
            }

            List<Predicate> requiredTerms = new ArrayList<>();

            for (String token : queryText.trim()
                    .toLowerCase(Locale.ROOT).split("\\s+")) {

                if (token.isBlank()) {
                    continue;
                }

                String pattern = "%" + escapeLike(token) + "%";

                List<Predicate> matches = new ArrayList<>();

                matches.add(like(cb, root.get("desiredTitle"), pattern));
                matches.add(like(cb, root.get("functionalArea"), pattern));
                matches.add(like(cb, root.get("plainLanguagePitch"), pattern));
                matches.add(like(cb, root.get("growthAspiration"), pattern));

                matches.add(existsInExperience(root, query, cb, pattern));
                matches.add(existsInEducation(root, query, cb, pattern));
                matches.add(existsInSkills(root, query, cb, pattern));

                requiredTerms.add(
                        cb.or(matches.toArray(Predicate[]::new))
                );
            }

            return cb.and(requiredTerms.toArray(Predicate[]::new));
        };
    }

    private Predicate existsInExperience(
            Root<Candidate> candidate,
            CriteriaQuery<?> query,
            CriteriaBuilder cb,
            String pattern
    ) {
        Subquery<Integer> subquery =
                query.subquery(Integer.class);

        Root<CandidateExperience> experience =
                subquery.from(CandidateExperience.class);

        subquery.select(cb.literal(1));

        subquery.where(
                cb.equal(
                        experience.get("candidate").get("userId"),
                        candidate.get("userId")
                ),
                cb.or(
                        like(cb, experience.get("jobTitle"), pattern),
                        like(cb, experience.get("description"), pattern)
                )
        );

        return cb.exists(subquery);
    }

    private Predicate existsInEducation(
            Root<Candidate> candidate,
            CriteriaQuery<?> query,
            CriteriaBuilder cb,
            String pattern
    ) {
        Subquery<Integer> subquery =
                query.subquery(Integer.class);

        Root<CandidateEducation> education =
                subquery.from(CandidateEducation.class);

        subquery.select(cb.literal(1));

        subquery.where(
                cb.equal(
                        education.get("candidate").get("userId"),
                        candidate.get("userId")
                ),
                cb.or(
                        like(cb, education.get("degree"), pattern),
                        like(cb, education.get("fieldOfStudy"), pattern)
                )
        );

        return cb.exists(subquery);
    }

    private Predicate existsInSkills(
            Root<Candidate> candidate,
            CriteriaQuery<?> query,
            CriteriaBuilder cb,
            String pattern
    ) {
        Subquery<Integer> subquery =
                query.subquery(Integer.class);

        Root<CandidateSkill> skill =
                subquery.from(CandidateSkill.class);

        subquery.select(cb.literal(1));

        subquery.where(
                cb.equal(
                        skill.get("candidate").get("userId"),
                        candidate.get("userId")
                ),
                like(
                        cb,
                        skill.get("skillTag").get("name"),
                        pattern
                )
        );

        return cb.exists(subquery);
    }

    private Specification<Candidate> matchesLocation(String location) {
        return (root, query, cb) -> {
            if (location == null || location.isBlank()) {
                return cb.conjunction();
            }

            String pattern = "%"
                    + escapeLike(location.trim().toLowerCase(Locale.ROOT))
                    + "%";

            return cb.or(
                    like(cb, root.get("city"), pattern),
                    like(cb, root.get("stateCountry"), pattern)
            );
        };
    }

    private Specification<Candidate> matchesDesiredTitle(String title) {
        return (root, query, cb) -> {
            if (title == null || title.isBlank()) {
                return cb.conjunction();
            }

            String pattern = "%"
                    + escapeLike(title.trim().toLowerCase(Locale.ROOT))
                    + "%";

            return like(cb, root.get("desiredTitle"), pattern);
        };
    }

    private Specification<Candidate> matchesNoticePeriod(Integer max) {
        return (root, query, cb) -> {
            if (max == null) {
                return cb.conjunction();
            }

            return cb.and(
                    cb.isNotNull(root.get("noticePeriod")),
                    cb.lessThanOrEqualTo(
                            root.get("noticePeriod"),
                            max
                    )
            );
        };
    }

    private EmployerCandidatePoolResult toEmployerResult(
            Candidate candidate
    ) {
        boolean isOpen =
                candidate.getVisibilityMode() == ProfileVisibilityMode.OPEN;

        UUID candidateId = candidate.getUserId();

        List<String> skills = entityManager.createQuery(
                        """
                        select s.skillTag.name
                        from CandidateSkill s
                        where s.candidate.userId = :candidateId
                        order by s.skillTag.name
                        """,
                        String.class
                )
                .setParameter("candidateId", candidateId)
                .getResultList();

        List<CandidateExperience> experiences =
                entityManager.createQuery(
                                """
                                select e
                                from CandidateExperience e
                                where e.candidate.userId = :candidateId
                                order by e.displayOrder
                                """,
                                CandidateExperience.class
                        )
                        .setParameter("candidateId", candidateId)
                        .getResultList();

        List<CandidateEducation> educations =
                entityManager.createQuery(
                                """
                                select e
                                from CandidateEducation e
                                where e.candidate.userId = :candidateId
                                order by e.displayOrder
                                """,
                                CandidateEducation.class
                        )
                        .setParameter("candidateId", candidateId)
                        .getResultList();

        boolean resumeAvailable = false;

        if (isOpen) {
            Long resumeCount = entityManager.createQuery(
                            """
                            select count(d)
                            from CandidateDocument d
                            where d.candidate.userId = :candidateId
                              and d.documentType = :documentType
                            """,
                            Long.class
                    )
                    .setParameter("candidateId", candidateId)
                    .setParameter("documentType", DocumentType.RESUME)
                    .getSingleResult();

            resumeAvailable = resumeCount > 0;
        }

        String verificationLabel =
                candidate.getEmploymentVerificationStatus()
                        == EmploymentVerificationStatus.VERIFIED
                        ? "Verified"
                        : "Not yet verified";

        return new EmployerCandidatePoolResult(
                candidate.getCandidateCode(),
                isOpen ? candidate.getFullName() : null,
                candidate.getCity(),
                candidate.getStateCountry(),
                candidate.getDesiredTitle(),
                candidate.getFunctionalArea(),
                candidate.getNoticePeriod(),
                candidate.getReadyFromDate() == null
                        ? null
                        : candidate.getReadyFromDate().toString(),
                candidate.getVisibilityMode().name(),
                verificationLabel,
                skills,
                experiences.stream()
                        .map(e -> new EmployerCandidatePoolResult.ExperienceSummary(
                                e.getJobTitle(),
                                e.getStartDate() == null
                                        ? null : e.getStartDate().toString(),
                                e.getEndDate() == null
                                        ? null : e.getEndDate().toString(),
                                e.getDescription()
                        ))
                        .toList(),
                educations.stream()
                        .map(e -> new EmployerCandidatePoolResult.EducationSummary(
                                e.getDegree(),
                                e.getInstitution(),
                                e.getFieldOfStudy(),
                                e.getYearOfPassing()
                        ))
                        .toList(),
                resumeAvailable
        );
    }

    private Predicate like(
            CriteriaBuilder cb,
            Path<String> path,
            String pattern
    ) {
        return cb.like(
                cb.lower(cb.coalesce(path, "")),
                pattern,
                '\\'
        );
    }

    private String escapeLike(String value) {
        return value
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}