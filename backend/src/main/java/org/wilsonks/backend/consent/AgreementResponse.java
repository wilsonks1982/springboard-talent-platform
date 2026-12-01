package org.wilsonks.backend.consent;


import java.time.Instant;
import java.util.UUID;

public record AgreementResponse(

        UUID agreementVersionId,

        ConsentType agreementType,

        String version,

        String title,

        String summary,

        String fullText,

        Instant publishedAt

) {
}
