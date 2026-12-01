package org.wilsonks.backend.consent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AgreementSeeder implements CommandLineRunner {

    private final AgreementVersionRepository repository;

    @Override
    @Transactional
    public void run(String... args) {

        seed(
                ConsentType.NDA,
                "A-1.0",
                "Candidate Confidentiality Agreement",
                "This agreement explains how candidate information "
                        + "and platform information are protected.",
                "PLACEHOLDER: Insert approved candidate agreement text."
        );

        seed(
                ConsentType.PRIVACY_POLICY,
                "P-1.0",
                "Privacy Policy",
                "This policy explains how Springboard collects, "
                        + "uses and protects personal information.",
                "PLACEHOLDER: Insert approved privacy policy text."
        );

        seed(
                ConsentType.EMPLOYER_DATA,
                "B-1.0",
                "Employer Confidentiality and Data Terms",
                "These terms explain how employers must handle "
                        + "candidate information.",
                "PLACEHOLDER: Insert approved employer agreement text."
        );
    }

    private void seed(
            ConsentType type,
            String version,
            String title,
            String summary,
            String fullText
    ) {

        if (repository.existsByAgreementTypeAndVersion(type, version)) {
            log.info(
                    "Agreement already exists: {} {}",
                    type,
                    version
            );
            return;
        }

        // Do not overwrite an existing published agreement.
        repository.findByAgreementTypeAndStatus(
                type,
                AgreementStatus.PUBLISHED
        ).ifPresent(existing -> {
            throw new IllegalStateException(
                    "Another published agreement already exists for "
                            + type + ". Seed cancelled."
            );
        });

        AgreementVersion agreement = new AgreementVersion();

        agreement.setAgreementType(type);
        agreement.setVersion(version);
        agreement.setTitle(title);
        agreement.setSummary(summary);
        agreement.setFullText(fullText);
        agreement.setStatus(AgreementStatus.PUBLISHED);
        agreement.setPublishedAt(Instant.now());

        repository.save(agreement);

        log.info("Initial agreement published: {} {}", type, version);
    }
}
