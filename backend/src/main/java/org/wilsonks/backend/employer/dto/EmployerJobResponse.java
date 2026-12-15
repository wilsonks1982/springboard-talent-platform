package org.wilsonks.backend.employer.dto;

import org.wilsonks.backend.domain.enums.WorkAuthorization;
import org.wilsonks.backend.domain.enums.CareerStage;
import org.wilsonks.backend.domain.enums.BehaviorTag;
import org.wilsonks.backend.employer.domain.enums.EmployerJobStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerWorkMode;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record EmployerJobResponse(

        UUID jobId,

        UUID engagementId,

        String jobTitle,

        String roleDescription,

        String qualificationsNeeded,

        BigDecimal compensationMin,

        BigDecimal compensationMax,

        List<String> benefitsOffered,

        String jobLocation,

        EmployerWorkMode workMode,

        Integer minimumYearsExperience,

        UUID requiredFunctionId,

        String requiredFunctionName,

        List<UUID> mustHaveSkillIds,

        List<String> mustHaveSkillNames,

        List<BehaviorTag> requiredBehaviors,

        CareerStage requiredCareerStage,

        WorkAuthorization requiredWorkAuthorization,

        EmployerJobStatus jobStatus,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {}