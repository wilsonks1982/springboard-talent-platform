package org.wilsonks.backend.dto.requests;

import org.wilsonks.backend.domain.enums.ProfileVisibilityMode;

public record ProfileVisibilityRequest(
        ProfileVisibilityMode visibilityMode
) {
}