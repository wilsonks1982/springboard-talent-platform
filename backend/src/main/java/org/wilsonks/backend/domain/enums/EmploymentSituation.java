package org.wilsonks.backend.domain.enums;

public enum EmploymentSituation {
    CURRENTLY_EMPLOYED,
    IMPACTED_BY_LAYOFF,
    ON_SABBATICAL,
    PLANNING_SABBATICAL,

    // Legacy values retained so existing PostgreSQL rows remain readable.
    RECENTLY_IMPACTED,
    CAREER_BREAK,
    RETURNING_TO_WORKFORCE
}
