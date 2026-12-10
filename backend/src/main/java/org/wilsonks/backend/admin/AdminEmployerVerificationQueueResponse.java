package org.wilsonks.backend.admin;

import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;

import java.time.LocalDateTime;
import java.util.UUID;

public record AdminEmployerVerificationQueueResponse(
        UUID engagementId,
        UUID companyId,
        String companyName,
        String primaryContactName,
        String primaryContactEmail,
        String primaryContactPhone,
        EmployerEngagementType engagementType,
        EmployerEngagementStatus engagementStatus,
        LocalDateTime submittedAt,
        Long daysWaiting
) {}
