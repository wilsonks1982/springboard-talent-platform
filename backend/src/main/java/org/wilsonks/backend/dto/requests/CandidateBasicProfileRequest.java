
package org.wilsonks.backend.dto.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.NonEmploymentReason;

import java.time.LocalDate;

public record CandidateBasicProfileRequest(

        @NotBlank(message = "Full name is required")
        String fullName,

        @NotBlank(message = "Phone is required")
        String phone,

        @NotBlank(message = "City is required")
        String city,

        @NotBlank(message = "State / country is required")
        String stateCountry,

        @Pattern(
                regexp = "^$|https?://.+",
                message = "LinkedIn URL must be a valid URL"
        )
        String linkedinUrl,

        @NotNull(message = "Employment situation is required")
        EmploymentSituation employmentSituation,

        NonEmploymentReason nonEmploymentReason,

        LocalDate lastWorkingDate,

        LocalDate readyFromDate,

        LocalDate plannedSabbaticalStartDate,

        // Change 5: Serving notice details
        Boolean servingNotice,

        LocalDate servingNoticeLastWorkingDate

) {
}
