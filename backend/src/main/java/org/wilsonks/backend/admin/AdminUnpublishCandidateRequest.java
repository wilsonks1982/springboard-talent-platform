package org.wilsonks.backend.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminUnpublishCandidateRequest(

        @NotBlank(message = "An unpublish note is required.")
        @Size(max = 1000, message = "The note cannot exceed 1000 characters.")
        String note,

        @NotBlank(message = "The section requiring correction is required.")
        @Size(max = 100, message = "The section cannot exceed 100 characters.")
        String section

) {}