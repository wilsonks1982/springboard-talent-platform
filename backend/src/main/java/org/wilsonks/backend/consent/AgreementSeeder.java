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
                """
                        Candidates trust Springboard with personal information. You may use it only to decide whether 
                        to hire them for your own roles.
                        Contact details are released only when a candidate agrees. Do not download in bulk, share 
                        outside your team, or reuse the data for anything else.
                        Delete candidate data within 30 days of a decision not to hire, tell us within 48 hours if 
                        there is a breach, and let us help candidates who ask to see or delete their data.
                        """,
                """
                        This Agreement is between [Legal entity name], [registered address] (Springboard) and the 
                        company registering on the platform (the Employer). The person accepting it confirms that 
                        they are authorised to bind the Employer. Springboard records the time, the person and 
                        the version.
                        
                        1. Definitions
                        1.1 Candidate Data means any information about a candidate that the Employer sees or receives 
                        through Springboard, including profile details, résumé, documents, compensation, availability, 
                        Springboard notes and contact details.
                        1.2 Authorised Users means people at the Employer, such as recruiters and hiring managers, 
                        whom the Employer has added to its account or to a specific job.
                        
                        2. Permitted use
                        2.1 The Employer may use Candidate Data only to assess candidates for the Employer own roles
                        and to communicate with them about those roles.
                        2.2 The Employer must not: sell, rent or share Candidate Data; add it to marketing lists; 
                        use it to profile candidates for another purpose; or use it to approach candidates for roles 
                        at another company.
                        2.3 Candidate contact details are released only when the candidate has accepted an introduction
                        or chosen to be open to contact. Until then, the Employer will communicate through the platform.
                        2.4 The Employer will not contact a candidates current employer, or any reference, without the 
                        candidates consent.
                        
                        3. Access and security
                        3.1 Only Authorised Users may see Candidate Data, and each user&#39;s access is limited to what 
                        they need. The Employer is responsible for what its Authorised Users do.
                        3.2 The Employer will not scrape, bulk-download or automatically collect Candidate Data, and 
                        will not copy it to personal devices, personal email or messaging apps.
                        3.3 The Employer will use reasonable security measures, including keeping passwords private and 
                        removing users who leave.
                        3.4 Springboard logs who views and downloads Candidate Data and may review the log. 
                        The Employer agrees to this.
                        
                        4. Breaches
                        
                        4.1 If the Employer learns that Candidate Data has been lost, accessed without permission or 
                        misused, it will tell Springboard within forty-eight (48) hours and cooperate with the 
                        response, including any notice to affected candidates or authorities.
                        
                        5. Keeping and deleting data
                        
                        5.1 If the Employer decides not to proceed with a candidate, it will delete that candidates 
                        data within thirty(30) days, unless the candidate has agreed that it may be kept or the law 
                        requires it.
                        
                        5.2 If the Employer hires a candidate, the data it needs becomes part of its own employment 
                        records, and the Employer handles it as its own data from then on.
                        5.3 If a candidate asks Springboard to correct or delete their data, the Employer will do so 
                        within ten (10) days of being told.
                        5.4 When the Employers account ends, it will delete all remaining Candidate Data within 
                        thirty (30) days and confirm in writing if asked.
                        
                        6. Data protection law
                        6.1 Each party will comply with the Digital Personal Data Protection Act, 2023 and its rules. 
                        Springboard collects candidate data with the candidate's consent and shares it with the 
                        Employer for the stated hiring purpose. Once the Employer receives it, the Employer is 
                        responsible for its own handling of that data.
                        
                        7. Springboard's confidential information
                        7.1 The Employer will keep Springboard's non-public information, such as its methods, pricing 
                        and platform, confidential during the relationship and for two (2) years after it ends.
                        
                        8. Breach of this Agreement
                        8.1 Springboard may suspend or end the Employer&#39;s access at once if it suspects a breach, 
                        and may seek a court order to stop it.
                        8.2 The Employer is responsible for losses to Springboard or candidates caused by its breach. 
                        [Lawyer to confirm the wording and any cap.]
                        
                        9. General
                        9.1 This Agreement is governed by the laws of India, and the courts at [Bengaluru] have 
                        exclusive jurisdiction.
                        9.2 Springboard may update this Agreement with notice, and the Employer will be asked to accept
                        the new version. Commercial terms, such as fees, are separate and are not part of this 
                        Agreement.
                        """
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
