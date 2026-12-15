package org.wilsonks.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

import org.wilsonks.backend.domain.enums.OpenToRemote;
import org.wilsonks.backend.domain.enums.WorkAuthorization;

import org.wilsonks.backend.domain.enums.CareerStage;
import org.wilsonks.backend.domain.enums.BehaviorTag;
import org.wilsonks.backend.domain.enums.ManagementPreference;

import java.util.Set;
import java.util.UUID;

public record CandidateCareerPreferencesRequest(

        String desiredTitle,

        List<UUID> desiredFunctionIds,

        CareerStage desiredCareerStage,

        Set<BehaviorTag> behaviorTags,

        ManagementPreference desiredManagementPreference,

        List<String> desiredIndustries,

        @NotEmpty(message = "At least one desired location is required")
        List<String> desiredLocations,

        @NotNull(message = "Work preference is required")
        OpenToRemote openToRemote,

        LocalDate readyFromDate,

        @NotNull(message = "Work authorization is required")
        WorkAuthorization workAuthorization,

        List<String> languages

) {
}