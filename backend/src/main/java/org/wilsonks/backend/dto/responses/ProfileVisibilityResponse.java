package org.wilsonks.backend.dto.responses;

import org.wilsonks.backend.domain.enums.ProfileVisibilityMode;

import java.time.OffsetDateTime;

public record ProfileVisibilityResponse(
        ProfileVisibilityMode visibilityMode,
        OffsetDateTime visibilityConfiguredAt
) {
}