package org.wilsonks.backend.dto.requests;

import org.wilsonks.backend.domain.enums.CandidateIntentOptionType;

import java.util.Set;

public record CandidateIntentRequest(
        Set<CandidateIntentOptionType> selectedOptions
) {
}
