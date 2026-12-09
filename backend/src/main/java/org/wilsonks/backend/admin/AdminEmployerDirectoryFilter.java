package org.wilsonks.backend.admin;

import java.time.LocalDate;

public record AdminEmployerDirectoryFilter(
        String q,
        String engagementStatus,
        String engagementType,
        String leadSource,
        LocalDate registeredFrom,
        LocalDate registeredTo
) {}
