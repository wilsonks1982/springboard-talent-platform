package org.wilsonks.backend.admin.talentsearch;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.admin.audit.AdminAuditLogService;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.CandidateEducation;
import org.wilsonks.backend.domain.CandidateExperience;
import org.wilsonks.backend.domain.CandidateIndustry;
import org.wilsonks.backend.domain.CandidateSkill;
import org.wilsonks.backend.domain.CandidateDocument;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.domain.enums.ParsingStatus;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TalentSearchService {
    private static final int DEFAULT_PAGE_SIZE = 25;
    private static final int MAX_PAGE_SIZE = 100;
    private static final int RESUME_SNIPPET_LENGTH = 180;
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "(?i)\\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}\\b");
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(?<!\\w)(?:\\+?\\d[\\d\\s().-]{7,}\\d)(?!\\w)");

    private final CandidatesRepository candidatesRepository;
    private final AdminAuditLogService adminAuditLogService;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public Page<TalentSearchResult> search(String q, String location, String desiredTitle,
                                           Integer noticePeriodMax, TalentSearchSort sort, TalentSearchScope searchIn, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = size <= 0 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);
        TalentSearchSort effectiveSort = sort == null ? TalentSearchSort.NEWEST : sort;
        TalentSearchScope effectiveScope = searchIn == null ? TalentSearchScope.PROFILE : searchIn;

        adminAuditLogService.recordTalentSearch(buildAuditNote(q, location, desiredTitle,
                noticePeriodMax, effectiveSort, effectiveScope, safePage, safeSize));

        Sort pageableSort = switch (effectiveSort) {
            case NOTICE_PERIOD -> Sort.by(Sort.Order.asc("noticePeriod").nullsLast(),
                    Sort.Order.desc("publishedAt"));
            case NEWEST -> Sort.by(Sort.Order.desc("publishedAt"));
            case RELEVANCE -> Sort.unsorted(); // The Criteria query applies the weighted relevance order.
        };

        Pageable pageable = PageRequest.of(safePage, safeSize, pageableSort);

        // First milestone: search every existing Candidate profile, without publication or NDA eligibility filters.
        Specification<Candidate> specification = matchesText(q, effectiveScope)
                .and(matchesLocation(location))
                .and(matchesDesiredTitle(desiredTitle))
                .and(matchesNoticePeriod(noticePeriodMax))
                .and(orderByRelevance(q, effectiveSort, effectiveScope));

        Page<Candidate> candidates = candidatesRepository.findAll(specification, pageable);
        Map<UUID, List<TalentSearchResult.MatchReason>> reasonsByCandidate =
                loadMatchReasons(candidates.getContent(), q, effectiveScope);

        return candidates.map(candidate -> new TalentSearchResult(
                candidate.getUserId(), candidate.getCandidateCode(), candidate.getFullName(),
                candidate.getCity(), candidate.getStateCountry(), candidate.getDesiredTitle(),
                candidate.getFunctionalArea(), candidate.getNoticePeriod(), candidate.getVisibilityMode(),
                candidate.getPublishedAt(),
                reasonsByCandidate.getOrDefault(candidate.getUserId(), List.of())));
    }

    /**
     * Loads the searchable child records for this page in batches, then explains
     * the actual fields that matched the same keyword tokens used by the search.
     * This is intentionally separate from relevance scoring and does not affect ordering.
     */
    private Map<UUID, List<TalentSearchResult.MatchReason>> loadMatchReasons(
            List<Candidate> candidates, String queryText, TalentSearchScope searchIn) {
        if (candidates.isEmpty() || queryText == null || queryText.isBlank()) {
            return Map.of();
        }

        List<String> searchTokens = tokens(queryText);
        List<UUID> candidateIds = candidates.stream()
                .map(Candidate::getUserId)
                .toList();

        boolean includeProfile = searchIn != TalentSearchScope.RESUME;
        boolean includeResume = searchIn != TalentSearchScope.PROFILE;

        List<CandidateExperience> experiences = includeProfile ? entityManager.createQuery(
                        "select e from CandidateExperience e where e.candidate.userId in :ids",
                        CandidateExperience.class)
                .setParameter("ids", candidateIds).getResultList() : List.of();

        List<CandidateEducation> educations = includeProfile ? entityManager.createQuery(
                        "select e from CandidateEducation e where e.candidate.userId in :ids",
                        CandidateEducation.class)
                .setParameter("ids", candidateIds).getResultList() : List.of();

        List<CandidateSkill> skills = includeProfile ? entityManager.createQuery(
                        "select s from CandidateSkill s join fetch s.skillTag where s.candidate.userId in :ids",
                        CandidateSkill.class)
                .setParameter("ids", candidateIds).getResultList() : List.of();

        List<CandidateIndustry> industries = includeProfile ? entityManager.createQuery(
                        "select i from CandidateIndustry i join fetch i.industryTag where i.candidate.userId in :ids",
                        CandidateIndustry.class)
                .setParameter("ids", candidateIds).getResultList() : List.of();

        List<CandidateDocument> resumes = includeResume ? entityManager.createQuery(
                        "select d from CandidateDocument d where d.candidate.userId in :ids " +
                        "and d.documentType = :documentType and d.parsingStatus = :parsingStatus " +
                        "and d.extractedText is not null",
                        CandidateDocument.class)
                .setParameter("ids", candidateIds)
                .setParameter("documentType", DocumentType.RESUME)
                .setParameter("parsingStatus", ParsingStatus.COMPLETED)
                .getResultList() : List.of();

        Map<UUID, List<CandidateExperience>> experiencesByCandidate =
                groupByCandidateId(experiences, e -> e.getCandidate().getUserId());
        Map<UUID, List<CandidateEducation>> educationsByCandidate =
                groupByCandidateId(educations, e -> e.getCandidate().getUserId());
        Map<UUID, List<CandidateSkill>> skillsByCandidate =
                groupByCandidateId(skills, e -> e.getCandidate().getUserId());
        Map<UUID, List<CandidateIndustry>> industriesByCandidate =
                groupByCandidateId(industries, e -> e.getCandidate().getUserId());

        Map<UUID, List<TalentSearchResult.MatchReason>> result = new java.util.HashMap<>();
        for (Candidate candidate : candidates) {
            Map<String, TalentSearchResult.MatchReason> reasons = new LinkedHashMap<>();

            if (includeProfile) {
                addReason(reasons, "DESIRED_TITLE", candidate.getDesiredTitle(), searchTokens);
                addReason(reasons, "PROFILE", candidate.getFunctionalArea(), searchTokens);
                addReason(reasons, "PROFILE", candidate.getPlainLanguagePitch(), searchTokens);
                addReason(reasons, "PROFILE", candidate.getGrowthAspiration(), searchTokens);
            }

            for (CandidateSkill skill : skillsByCandidate.getOrDefault(candidate.getUserId(), List.of())) {
                if (skill.getSkillTag() != null) {
                    addTagReason(reasons, "SKILL", skill.getSkillTag().getName(),
                            skill.getSkillTag().getCode(), searchTokens);
                }
            }

            for (CandidateIndustry industry : industriesByCandidate.getOrDefault(candidate.getUserId(), List.of())) {
                if (industry.getIndustryTag() != null) {
                    addTagReason(reasons, "INDUSTRY", industry.getIndustryTag().getName(),
                            industry.getIndustryTag().getCode(), searchTokens);
                }
            }

            for (CandidateExperience experience :
                    experiencesByCandidate.getOrDefault(candidate.getUserId(), List.of())) {
                addReason(reasons, "EXPERIENCE", experience.getJobTitle(), searchTokens);
                addReason(reasons, "EXPERIENCE", experience.getCompanyName(), searchTokens);
                addReason(reasons, "EXPERIENCE", experience.getDescription(), searchTokens);
            }

            for (CandidateEducation education :
                    educationsByCandidate.getOrDefault(candidate.getUserId(), List.of())) {
                addReason(reasons, "EDUCATION", education.getDegree(), searchTokens);
                addReason(reasons, "EDUCATION", education.getInstitution(), searchTokens);
                addReason(reasons, "EDUCATION", education.getFieldOfStudy(), searchTokens);
            }

            if (includeResume) {
                resumes.stream()
                        .filter(document -> document.getCandidate().getUserId().equals(candidate.getUserId()))
                        .map(CandidateDocument::getExtractedText)
                        .forEach(text -> addResumeReason(reasons, text, searchTokens));
            }

            result.put(candidate.getUserId(), List.copyOf(reasons.values()));
        }
        return result;
    }

    private <T> Map<UUID, List<T>> groupByCandidateId(
            List<T> items, Function<T, UUID> candidateIdExtractor) {
        return items.stream().collect(Collectors.groupingBy(candidateIdExtractor));
    }

    private void addTagReason(Map<String, TalentSearchResult.MatchReason> reasons,
                              String category, String name, String code, List<String> searchTokens) {
        boolean nameMatches = name != null && searchTokens.stream()
                .anyMatch(token -> name.toLowerCase(Locale.ROOT).contains(token));
        boolean codeMatches = code != null && searchTokens.stream()
                .anyMatch(token -> code.toLowerCase(Locale.ROOT).contains(token));

        if (nameMatches) {
            addReason(reasons, category, name, searchTokens);
        } else if (codeMatches) {
            // A code-only match is explained with the readable tag name where available.
            String displayValue = name == null || name.isBlank() ? code.trim() : name.trim();
            String key = category + "|" + displayValue.toLowerCase(Locale.ROOT);
            reasons.putIfAbsent(key, new TalentSearchResult.MatchReason(
                    category, displayValue, matchingTerms(displayValue, searchTokens)));
        }
    }

    private void addReason(Map<String, TalentSearchResult.MatchReason> reasons,
                           String category, String rawValue, List<String> searchTokens) {
        if (rawValue == null || rawValue.isBlank()) return;

        String normalized = rawValue.toLowerCase(Locale.ROOT);
        boolean matched = searchTokens.stream().anyMatch(normalized::contains);
        if (!matched) return;

        String displayValue = matchingSnippet(rawValue.trim(), searchTokens);

        String key = category + "|" + displayValue.toLowerCase(Locale.ROOT);
        reasons.putIfAbsent(key, new TalentSearchResult.MatchReason(
                category, displayValue, matchingTerms(displayValue, searchTokens)));
    }

    /**
     * Adds a short, keyword-centered resume excerpt. Contact details are redacted before
     * the excerpt is returned so extracted resume text is never exposed wholesale.
     */
    private void addResumeReason(Map<String, TalentSearchResult.MatchReason> reasons,
                                 String extractedText, List<String> searchTokens) {
        if (extractedText == null || extractedText.isBlank()) return;

        String normalizedText = extractedText.toLowerCase(Locale.ROOT);
        boolean hasMatchingTerm = searchTokens.stream()
                .anyMatch(token -> normalizedText.contains(token.toLowerCase(Locale.ROOT)));
        if (!hasMatchingTerm) return;

        String safeText = EMAIL_PATTERN.matcher(extractedText).replaceAll("[email hidden]");
        safeText = PHONE_PATTERN.matcher(safeText).replaceAll("[phone hidden]");

        String displayValue = matchingResumeSnippet(safeText.trim(), searchTokens);
        if (displayValue.isBlank()) return;

        String key = "RESUME|" + displayValue.toLowerCase(Locale.ROOT);
        reasons.putIfAbsent(key, new TalentSearchResult.MatchReason(
                "RESUME", displayValue, matchingTerms(displayValue, searchTokens)));
    }

    /** Returns only query tokens that visibly occur in the displayed match text. */
    private List<String> matchingTerms(String value, List<String> searchTokens) {
        if (value == null || value.isBlank()) return List.of();
        String normalized = value.toLowerCase(Locale.ROOT);
        return searchTokens.stream()
                .filter(token -> normalized.contains(token.toLowerCase(Locale.ROOT)))
                .distinct()
                .toList();
    }

    private String matchingResumeSnippet(String value, List<String> searchTokens) {
        if (value.length() <= RESUME_SNIPPET_LENGTH) return value;

        String lower = value.toLowerCase(Locale.ROOT);
        int matchIndex = searchTokens.stream()
                .mapToInt(token -> lower.indexOf(token.toLowerCase(Locale.ROOT)))
                .filter(index -> index >= 0)
                .min()
                .orElse(0);

        int start = Math.max(0, matchIndex - 65);
        int end = Math.min(value.length(), start + RESUME_SNIPPET_LENGTH);
        if (end - start < RESUME_SNIPPET_LENGTH) {
            start = Math.max(0, end - RESUME_SNIPPET_LENGTH);
        }

        // Avoid cutting words at either edge where possible.
        if (start > 0) {
            int nextSpace = value.indexOf(' ', start);
            if (nextSpace >= 0 && nextSpace < matchIndex) start = nextSpace + 1;
        }
        if (end < value.length()) {
            int previousSpace = value.lastIndexOf(' ', end);
            if (previousSpace > matchIndex) end = previousSpace;
        }

        String snippet = value.substring(start, end).trim();
        return (start > 0 ? "..." : "") + snippet + (end < value.length() ? "..." : "");
    }

    private String matchingSnippet(String value, List<String> searchTokens) {
        if (value.length() <= 120) return value;

        String lower = value.toLowerCase(Locale.ROOT);
        int matchIndex = searchTokens.stream()
                .mapToInt(lower::indexOf)
                .filter(index -> index >= 0)
                .min()
                .orElse(0);
        int start = Math.max(0, matchIndex - 45);
        int end = Math.min(value.length(), start + 120);
        if (end - start < 120) start = Math.max(0, end - 120);

        String snippet = value.substring(start, end).trim();
        return (start > 0 ? "..." : "") + snippet + (end < value.length() ? "..." : "");
    }

    private String buildAuditNote(String q, String location, String desiredTitle,
                                  Integer noticePeriodMax, TalentSearchSort sort, TalentSearchScope searchIn, int page, int size) {
        return "q=" + safe(q) + "; location=" + safe(location) + "; desiredTitle=" + safe(desiredTitle)
                + "; noticePeriodMax=" + (noticePeriodMax == null ? "" : noticePeriodMax)
                + "; sort=" + sort.name() + "; searchIn=" + searchIn.name()
                + "; page=" + page + "; size=" + size;
    }

    private String safe(String value) {
        return value == null ? "" : value.trim();
    }

    /** Keyword search excludes identity and location fields; location has its own filter. */
    private Specification<Candidate> matchesText(String queryText, TalentSearchScope searchIn) {
        return (root, query, cb) -> {
            if (queryText == null || queryText.isBlank()) return cb.conjunction();

            List<Predicate> requiredTerms = new ArrayList<>();
            for (String raw : tokens(queryText)) {
                String term = likePattern(raw);
                List<Predicate> matches = new ArrayList<>();

                if (searchIn != TalentSearchScope.RESUME) {
                    matches.add(like(cb, root.get("desiredTitle"), term));
                    matches.add(like(cb, root.get("functionalArea"), term));
                    matches.add(like(cb, root.get("plainLanguagePitch"), term));
                    matches.add(like(cb, root.get("growthAspiration"), term));
                    matches.add(experienceExists(root, query, cb, raw, false));
                    matches.add(educationExists(root, query, cb, raw, false));
                    matches.add(skillExists(root, query, cb, raw, false));
                    matches.add(industryExists(root, query, cb, raw, false));
                }
                if (searchIn != TalentSearchScope.PROFILE) {
                    matches.add(resumeExists(root, query, cb, raw, false));
                }

                // Every token must match at least one searchable field/category.
                requiredTerms.add(cb.or(matches.toArray(Predicate[]::new)));
            }
            return cb.and(requiredTerms.toArray(Predicate[]::new));
        };
    }

    /** Adds weighted relevance ordering only to the result query, never to the count query. */
    private Specification<Candidate> orderByRelevance(String queryText, TalentSearchSort sort, TalentSearchScope searchIn) {
        return (root, query, cb) -> {
            if (sort != TalentSearchSort.RELEVANCE) return cb.conjunction();

            // Spring Data creates a separate Long count query for pagination.
            if (query.getResultType() == Long.class || query.getResultType() == long.class) {
                return cb.conjunction();
            }

            if (queryText == null || queryText.isBlank()) {
                query.orderBy(cb.desc(root.get("publishedAt")));
                return cb.conjunction();
            }

            Expression<Integer> totalScore = null;
            for (String raw : tokens(queryText)) {
                Expression<Integer> tokenScore = scoreToken(root, query, cb, raw, searchIn);
                totalScore = totalScore == null ? tokenScore : cb.sum(totalScore, tokenScore);
            }

            if (totalScore != null) {
                query.orderBy(cb.desc(totalScore), cb.desc(root.get("publishedAt")));
            } else {
                query.orderBy(cb.desc(root.get("publishedAt")));
            }
            return cb.conjunction();
        };
    }

    /**
     * Scores each token independently. Exact field/tag matches receive the full category weight;
     * substring matches receive half. Scores from different categories and tokens accumulate.
     */
    private Expression<Integer> scoreToken(Root<Candidate> root, CriteriaQuery<?> query,
                                           CriteriaBuilder cb, String raw, TalentSearchScope searchIn) {
        String pattern = likePattern(raw);
        List<Expression<Integer>> parts = new ArrayList<>();

        if (searchIn != TalentSearchScope.RESUME) {
            parts.add(weighted(cb, skillExists(root, query, cb, raw, true),
                    skillExists(root, query, cb, raw, false), 100));
            parts.add(weighted(cb, industryExists(root, query, cb, raw, true),
                    industryExists(root, query, cb, raw, false), 80));
            parts.add(weighted(cb, equal(cb, root.get("desiredTitle"), raw),
                    like(cb, root.get("desiredTitle"), pattern), 60));
            parts.add(weighted(cb, experienceExists(root, query, cb, raw, true),
                    experienceExists(root, query, cb, raw, false), 40));
            parts.add(weighted(cb, educationExists(root, query, cb, raw, true),
                    educationExists(root, query, cb, raw, false), 20));

            Predicate generalExact = cb.or(
                    equal(cb, root.get("functionalArea"), raw),
                    equal(cb, root.get("plainLanguagePitch"), raw),
                    equal(cb, root.get("growthAspiration"), raw));
            Predicate generalPartial = cb.or(
                    like(cb, root.get("functionalArea"), pattern),
                    like(cb, root.get("plainLanguagePitch"), pattern),
                    like(cb, root.get("growthAspiration"), pattern));
            parts.add(weighted(cb, generalExact, generalPartial, 10));
        }
        if (searchIn != TalentSearchScope.PROFILE) {
            parts.add(weighted(cb,
                    resumeExists(root, query, cb, raw, true),
                    resumeExists(root, query, cb, raw, false), 15));
        }

        Expression<Integer> score = parts.get(0);
        for (int i = 1; i < parts.size(); i++) score = cb.sum(score, parts.get(i));
        return score;
    }

    private Expression<Integer> weighted(CriteriaBuilder cb, Predicate exactMatch,
                                         Predicate partialMatch, int weight) {
        return cb.<Integer>selectCase()
                .when(exactMatch, weight)
                .when(partialMatch, weight / 2)
                .otherwise(0);
    }

    private Predicate skillExists(Root<Candidate> candidate, CriteriaQuery<?> query,
                                  CriteriaBuilder cb, String raw, boolean exact) {
        Subquery<Integer> subquery = query.subquery(Integer.class);
        Root<CandidateSkill> skill = subquery.from(CandidateSkill.class);
        Expression<String> name = cb.lower(cb.coalesce(skill.get("skillTag").get("name"), ""));
        Expression<String> code = cb.lower(cb.coalesce(skill.get("skillTag").get("code"), ""));
        Predicate tagMatch = exact
                ? cb.or(cb.equal(name, raw), cb.equal(code, raw))
                : cb.or(cb.like(name, likePattern(raw), '\\'), cb.like(code, likePattern(raw), '\\'));
        subquery.select(cb.literal(1));
        subquery.where(cb.equal(skill.get("candidate").get("userId"), candidate.get("userId")), tagMatch);
        return cb.exists(subquery);
    }

    private Predicate industryExists(Root<Candidate> candidate, CriteriaQuery<?> query,
                                     CriteriaBuilder cb, String raw, boolean exact) {
        Subquery<Integer> subquery = query.subquery(Integer.class);
        Root<CandidateIndustry> industry = subquery.from(CandidateIndustry.class);
        Expression<String> name = cb.lower(cb.coalesce(industry.get("industryTag").get("name"), ""));
        Expression<String> code = cb.lower(cb.coalesce(industry.get("industryTag").get("code"), ""));
        Predicate tagMatch = exact
                ? cb.or(cb.equal(name, raw), cb.equal(code, raw))
                : cb.or(cb.like(name, likePattern(raw), '\\'), cb.like(code, likePattern(raw), '\\'));
        subquery.select(cb.literal(1));
        subquery.where(cb.equal(industry.get("candidate").get("userId"), candidate.get("userId")), tagMatch);
        return cb.exists(subquery);
    }

    private Predicate experienceExists(Root<Candidate> candidate, CriteriaQuery<?> query,
                                       CriteriaBuilder cb, String raw, boolean exact) {
        Subquery<Integer> subquery = query.subquery(Integer.class);
        Root<CandidateExperience> experience = subquery.from(CandidateExperience.class);
        Predicate fields = exact
                ? cb.or(equal(cb, experience.get("jobTitle"), raw),
                equal(cb, experience.get("companyName"), raw),
                equal(cb, experience.get("description"), raw))
                : cb.or(like(cb, experience.get("jobTitle"), likePattern(raw)),
                like(cb, experience.get("companyName"), likePattern(raw)),
                like(cb, experience.get("description"), likePattern(raw)));
        subquery.select(cb.literal(1));
        subquery.where(cb.equal(experience.get("candidate").get("userId"), candidate.get("userId")), fields);
        return cb.exists(subquery);
    }

    private Predicate educationExists(Root<Candidate> candidate, CriteriaQuery<?> query,
                                      CriteriaBuilder cb, String raw, boolean exact) {
        Subquery<Integer> subquery = query.subquery(Integer.class);
        Root<CandidateEducation> education = subquery.from(CandidateEducation.class);
        Predicate fields = exact
                ? cb.or(equal(cb, education.get("degree"), raw),
                equal(cb, education.get("institution"), raw),
                equal(cb, education.get("fieldOfStudy"), raw))
                : cb.or(like(cb, education.get("degree"), likePattern(raw)),
                like(cb, education.get("institution"), likePattern(raw)),
                like(cb, education.get("fieldOfStudy"), likePattern(raw)));
        subquery.select(cb.literal(1));
        subquery.where(cb.equal(education.get("candidate").get("userId"), candidate.get("userId")), fields);
        return cb.exists(subquery);
    }

    private Predicate resumeExists(Root<Candidate> candidate, CriteriaQuery<?> query,
                                   CriteriaBuilder cb, String raw, boolean exact) {
        Subquery<Integer> subquery = query.subquery(Integer.class);
        Root<CandidateDocument> document = subquery.from(CandidateDocument.class);
        Expression<String> extractedText = cb.lower(cb.coalesce(document.get("extractedText"), ""));
        Predicate textMatch = exact
                ? cb.equal(extractedText, raw)
                : cb.like(extractedText, likePattern(raw), '\\');
        subquery.select(cb.literal(1));
        subquery.where(
                cb.equal(document.get("candidate").get("userId"), candidate.get("userId")),
                cb.equal(document.get("documentType"), DocumentType.RESUME),
                cb.equal(document.get("parsingStatus"), ParsingStatus.COMPLETED),
                textMatch);
        return cb.exists(subquery);
    }

    private Predicate equal(CriteriaBuilder cb, jakarta.persistence.criteria.Path<String> path, String value) {
        return cb.equal(cb.lower(cb.coalesce(path, "")), value);
    }

    private Predicate like(CriteriaBuilder cb, jakarta.persistence.criteria.Path<String> path, String pattern) {
        return cb.like(cb.lower(cb.coalesce(path, "")), pattern, '\\');
    }

    private List<String> tokens(String queryText) {
        List<String> result = new ArrayList<>();
        for (String token : queryText.trim().toLowerCase(Locale.ROOT).split("\\s+")) {
            if (!token.isBlank()) result.add(token);
        }
        return result;
    }

    private String likePattern(String value) {
        return "%" + escapeLike(value) + "%";
    }

    private String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }

    private Specification<Candidate> matchesLocation(String location) {
        return (root, query, cb) -> {
            if (location == null || location.isBlank()) return cb.conjunction();
            String value = likePattern(location.trim().toLowerCase(Locale.ROOT));
            return cb.or(like(cb, root.get("city"), value), like(cb, root.get("stateCountry"), value));
        };
    }

    private Specification<Candidate> matchesDesiredTitle(String title) {
        return (root, query, cb) -> {
            if (title == null || title.isBlank()) return cb.conjunction();
            String value = likePattern(title.trim().toLowerCase(Locale.ROOT));
            return like(cb, root.get("desiredTitle"), value);
        };
    }

    private Specification<Candidate> matchesNoticePeriod(Integer max) {
        return (root, query, cb) -> max == null ? cb.conjunction()
                : cb.and(cb.isNotNull(root.get("noticePeriod")),
                cb.lessThanOrEqualTo(root.get("noticePeriod"), max));
    }
}