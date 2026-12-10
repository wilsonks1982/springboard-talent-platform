
package org.wilsonks.backend.admin;

import org.wilsonks.backend.employer.domain.enums.EmployerCompanyIndustry;
import org.wilsonks.backend.employer.domain.enums.EmployerCompanySize;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;

import java.time.LocalDateTime;
import java.util.UUID;

public record AdminEmployerVerificationDetailsResponse(
        UUID engagementId,
        UUID companyId,

        String companyName,
        EmployerCompanyIndustry industry,
        EmployerCompanySize companySize,
        String website,

        String primaryContactName,
        String primaryContactEmail,
        String primaryContactPhone,

        EmployerEngagementType engagementType,
        String context,
        EmployerEngagementStatus engagementStatus,

        boolean feeTierAgreementAccepted,
        LocalDateTime feeTierAgreementAcceptedAt,
        boolean firstPlacementUsed,

        LocalDateTime submittedAt
) {}
