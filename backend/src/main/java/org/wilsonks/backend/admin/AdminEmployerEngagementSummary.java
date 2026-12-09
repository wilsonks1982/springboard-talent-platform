
package org.wilsonks.backend.admin;

import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;

public record AdminEmployerEngagementSummary(
        EmployerEngagementType engagementType,
        EmployerEngagementStatus engagementStatus
) {}
