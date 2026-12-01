package org.wilsonks.backend.consent;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AgreementPublishRequest(

        @NotNull
        ConsentType agreementType,

        @NotBlank
        @Size(max = 30)
        String version,

        @NotBlank
        @Size(max = 255)
        String title,

        @NotBlank
        @Size(max = 1000)
        String summary,

        @NotBlank
        String fullText

) {
}
