package org.wilsonks.backend.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminSuspendEmployerEngagementRequest(

        @NotBlank(message = "Suspension reason is required.")
        @Size(max = 1000, message = "Suspension reason cannot exceed 1000 characters.")
        String reason

) {
}
