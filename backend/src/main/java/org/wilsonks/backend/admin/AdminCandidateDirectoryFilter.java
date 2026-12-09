package org.wilsonks.backend.admin;

import java.time.LocalDate;

public record AdminCandidateDirectoryFilter(
        String q,
        String publicationStatus,
        String employmentVerificationStatus,
        String profileVisibility,
        String source,
        String referringPartner,
        LocalDate registeredFrom,
        LocalDate registeredTo
) {}
