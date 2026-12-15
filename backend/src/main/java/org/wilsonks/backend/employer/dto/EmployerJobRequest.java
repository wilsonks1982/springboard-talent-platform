
package org.wilsonks.backend.employer.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.wilsonks.backend.domain.enums.WorkAuthorization;
import org.wilsonks.backend.domain.enums.CareerStage;
import org.wilsonks.backend.domain.enums.BehaviorTag;
import org.wilsonks.backend.employer.domain.enums.EmployerWorkMode;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record EmployerJobRequest(

        @NotBlank
        @Size(max = 255)
        String jobTitle,

        @NotBlank
        String roleDescription,

        @NotBlank
        String qualificationsNeeded,

        @NotNull
        @DecimalMin("0.0")
        BigDecimal compensationMin,

        @NotNull
        @DecimalMin("0.0")
        BigDecimal compensationMax,

        List<String> benefitsOffered,

        @Size(max = 255)
        String jobLocation,

        EmployerWorkMode workMode,

        Integer minimumYearsExperience,

        UUID requiredFunctionId,

        List<UUID> mustHaveSkillIds,

        List<BehaviorTag> requiredBehaviors,

        CareerStage requiredCareerStage,

        WorkAuthorization requiredWorkAuthorization

) {}
