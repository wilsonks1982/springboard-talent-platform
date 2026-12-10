
package org.wilsonks.backend.admin;

import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AdminApproveEmployerEngagementRequest(

        @Size(max = 2000, message = "Internal note cannot exceed 2000 characters.")
        String internalNote,

        LocalDate trialEndDate

) {
}
