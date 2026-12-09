
package org.wilsonks.backend.admin;

import org.wilsonks.backend.employer.domain.enums.EmployerCompanyIndustry;
import org.wilsonks.backend.employer.domain.enums.EmployerCompanySize;
import org.wilsonks.backend.employer.domain.enums.EmployerLeadSource;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record AdminEmployerDirectoryResponse(
        UUID companyId,
        String companyName,
        String primaryContactName,
        String primaryContactEmail,
        String primaryContactPhone,
        EmployerCompanyIndustry industry,
        EmployerCompanySize companySize,
        String website,
        boolean accountActive,
        EmployerLeadSource leadSource,
        OffsetDateTime registeredAt,
        List<AdminEmployerEngagementSummary> engagements
) {}
