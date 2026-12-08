package org.wilsonks.backend.dto.responses;

import java.time.OffsetDateTime;
import java.util.List;

public record PublishProfileResponse(
        boolean published,
        String publicationStatus,
        List<String> errors,
        OffsetDateTime publishedAt
) {}