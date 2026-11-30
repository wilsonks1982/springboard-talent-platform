package org.wilsonks.backend.consent;

public record ConsentDocument(
        ConsentType documentType,
        String version,
        String jurisdiction,
        boolean required
){}
