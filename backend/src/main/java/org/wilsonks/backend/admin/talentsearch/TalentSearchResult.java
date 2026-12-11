package org.wilsonks.backend.admin.talentsearch;

import org.wilsonks.backend.domain.enums.ProfileVisibilityMode;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Admin-only result.
 * Deliberately excludes contact details and private verification data.
 */
public record TalentSearchResult(
        UUID candidateId,
        String candidateCode,
        String fullName,
        String city,
        String stateCountry,
        String desiredTitle,
        String functionalArea,
        Integer noticePeriod,
        ProfileVisibilityMode visibilityMode,
        OffsetDateTime publishedAt,
        List<MatchReason> matchReasons
) {
    public TalentSearchResult {
        matchReasons = matchReasons == null
                ? List.of()
                : List.copyOf(matchReasons);
    }

    /** Backward-compatible constructor for callers that do not supply match explanations. */
    public TalentSearchResult(
            UUID candidateId,
            String candidateCode,
            String fullName,
            String city,
            String stateCountry,
            String desiredTitle,
            String functionalArea,
            Integer noticePeriod,
            ProfileVisibilityMode visibilityMode,
            OffsetDateTime publishedAt
    ) {
        this(candidateId, candidateCode, fullName, city, stateCountry, desiredTitle,
                functionalArea, noticePeriod, visibilityMode, publishedAt, List.of());
    }

    public record MatchReason(
            String category,
            String value,
            List<String> matchedTerms
    ) {
        public MatchReason {
            matchedTerms = matchedTerms == null
                    ? List.of()
                    : List.copyOf(matchedTerms);
        }
    }
}
