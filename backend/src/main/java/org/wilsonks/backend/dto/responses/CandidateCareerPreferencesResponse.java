
package org.wilsonks.backend.dto.responses;

import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.FunctionTag;
import org.wilsonks.backend.domain.enums.OpenToRemote;
import org.wilsonks.backend.domain.enums.WorkAuthorization;
import org.wilsonks.backend.domain.enums.CareerStage;
import org.wilsonks.backend.domain.enums.BehaviorTag;
import org.wilsonks.backend.domain.enums.ManagementPreference;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public record CandidateCareerPreferencesResponse(
        String desiredTitle,
        List<UUID> desiredFunctionIds,
        List<String> desiredFunctionNames,
        CareerStage desiredCareerStage,
        Set<BehaviorTag> behaviorTags,
        ManagementPreference desiredManagementPreference,
        List<String> desiredIndustries,
        List<String> desiredLocations,
        OpenToRemote openToRemote,
        Integer noticePeriod,
        LocalDate readyFromDate,
        WorkAuthorization workAuthorization,
        List<String> languages
) {
    public static CandidateCareerPreferencesResponse of(
            Candidate candidate
    ) {
        List<FunctionTag> functions = candidate.getDesiredFunctions() == null
                ? List.of()
                : List.copyOf(candidate.getDesiredFunctions());

        return new CandidateCareerPreferencesResponse(
                candidate.getDesiredTitle(),
                functions.stream().map(FunctionTag::getId).toList(),
                functions.stream().map(FunctionTag::getName).toList(),
                candidate.getDesiredCareerStage(),
                candidate.getBehaviorTags() == null
                        ? Set.of()
                        : Set.copyOf(candidate.getBehaviorTags()),
                candidate.getDesiredManagementPreference(),
                candidate.getDesiredIndustries() == null
                        ? List.of()
                        : List.copyOf(candidate.getDesiredIndustries()),
                candidate.getDesiredLocations() == null
                        ? List.of()
                        : List.copyOf(candidate.getDesiredLocations()),
                candidate.getOpenToRemote(),
                candidate.getNoticePeriod(),
                candidate.getReadyFromDate(),
                candidate.getWorkAuthorization(),
                candidate.getLanguages() == null
                        ? List.of()
                        : List.copyOf(candidate.getLanguages())
        );
    }
}