package org.wilsonks.backend.dto.responses;

import org.wilsonks.backend.domain.enums.CandidateIntentOptionType;

import java.util.Set;

public record CandidateIntentResponse(
        Set<CandidateIntentOptionType> selectedOptions,
        String publicationStatus
) {
}
