package org.wilsonks.backend.consent;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ConsentRequest(
        @NotNull ConsentType documentType,
        @NotBlank String documentVersion,
        @NotBlank String jurisdiction
){}
