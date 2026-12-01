package org.wilsonks.backend.consent;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AgreementService {

    private final AgreementVersionRepository repository;

    @Transactional(readOnly = true)
    public AgreementResponse getCurrentAgreement(ConsentType type) {

        AgreementVersion agreement = repository
                .findByAgreementTypeAndStatus(
                        type,
                        AgreementStatus.PUBLISHED
                )
                .orElseThrow(() ->
                        new IllegalStateException(
                                "No published agreement found for: " + type
                        )
                );

        return toResponse(agreement);
    }

    @Transactional(readOnly = true)
    public List<AgreementResponse> getAgreementHistory(
            ConsentType type
    ) {

        return repository
                .findAllByAgreementTypeOrderByCreatedAtDesc(type)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AgreementResponse publishAgreement(
            ConsentType type,
            String version,
            String title,
            String summary,
            String fullText
    ) {

        if (repository.existsByAgreementTypeAndVersion(type, version)) {
            throw new IllegalArgumentException(
                    "Agreement version already exists: " + version
            );
        }

        if (title == null || title.isBlank()
                || summary == null || summary.isBlank()
                || fullText == null || fullText.isBlank()) {

            throw new IllegalArgumentException(
                    "Agreement title, summary and full text are required."
            );
        }

        // Retire the previous published version.
        repository.findByAgreementTypeAndStatus(
                type,
                AgreementStatus.PUBLISHED
        ).ifPresent(previous -> {
            previous.setStatus(AgreementStatus.RETIRED);
            repository.save(previous);
        });

        AgreementVersion agreement = new AgreementVersion();

        agreement.setAgreementType(type);
        agreement.setVersion(version);
        agreement.setTitle(title);
        agreement.setSummary(summary);
        agreement.setFullText(fullText);
        agreement.setStatus(AgreementStatus.PUBLISHED);
        agreement.setPublishedAt(Instant.now());

        AgreementVersion saved = repository.save(agreement);

        return toResponse(saved);
    }

    private AgreementResponse toResponse(
            AgreementVersion agreement
    ) {

        return new AgreementResponse(
                agreement.getAgreementVersionId(),
                agreement.getAgreementType(),
                agreement.getVersion(),
                agreement.getTitle(),
                agreement.getSummary(),
                agreement.getFullText(),
                agreement.getPublishedAt()
        );
    }
}
