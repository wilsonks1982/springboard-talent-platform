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
                """
                        Springboard shows you things that are not public: employers, roles, other candidates 
                        and our coaching material. Please keep them to yourself and use them only for your own 
                        career search.
                        Your own information stays yours. You can talk about your own résumé, offers and 
                        salary with anyone you like.
                        If you break this, we may close your account. This stays in force for two years 
                        after you leave.
                        """,
                """
                        This Agreement is between [Legal entity name], [registered address] ("Springboard") 
                        and the person creating a candidate account on the Springboard platform (you). 
                        You accept it by ticking the box at sign-up. Springboard records the time and the 
                        version you accepted.
                        
                        1. What counts as Confidential Information
                        
                        1.1 Anything you learn through Springboard that is not public, including:
                        (a)details of employers, roles and openings that are not publicly advertised, 
                        and anything an employer tells you through the platform;
                        (b)the identity, profile or any information about other candidates;
                        (c)Springboard`s coaching content, assessments, templates, methods and internal processes; and
                        (d)communications from Springboard team members or employers, unless they say otherwise.
                        
                        1.2 It does not include your own information, such as your résumé, profile, feedback 
                        you received about yourself, or offers made to you.
                        
                        
                        2. What you agree to do
                        
                        2.1 Use Confidential Information only for your own career search and development.
                        2.2 Not share it with anyone else, and not copy, screenshot, scrape, download in bulk 
                        or republish it, including on social media or messaging groups.
                        
                        2.3 Not use another candidate's information to contact them, recruit them or for any 
                        purpose except where they have chosen to connect with you.
                        2.4 Keep your account details private and tell us promptly if you think someone else 
                        has accessed your account.
                        
                        3. What is not restricted
                        
                        3.1 Information that is, or becomes, public without your fault; information you already 
                        knew; information you received lawfully from someone else; and information you must 
                        disclose by law or court order(tell us first where the law allows).
                        
                        3.2 You may always discuss your own profile, applications, interviews, offers and 
                        compensation with anyone, including your family, mentors, advisers and other employers.
                        
                        4. How long it lasts
                        
                        4.1 This Agreement applies while you hold an account and for two (2) years after it 
                        is closed. Obligations about other candidates; personal information continue for as 
                        long as you hold that information.
                        
                        5. Closing your account
                        
                        5.1 When your account closes, you will delete any Confidential Information you saved 
                        outside the platform.
                        
                        6. If the Agreement is broken
                        6.1 Springboard may suspend or close your account and remove your profile from search.
                        6.2 Because disclosure can cause harm that money cannot repair, Springboard may also 
                        seek a court order to stop a breach. 
                        
                        7. General
                        7.1 This Agreement is governed by the laws of India. The courts at [Bengaluru] have 
                        exclusive jurisdiction.
                        7.2 Springboard may update this Agreement. We will tell you before a new version applies, 
                        and you will be asked to accept it again.
                        7.3 Nothing here is a contract of employment, and Springboard does not guarantee 
                        any job or outcome.
                        """
        );

        seed(
                ConsentType.DATA_SHARING,
                "DS-1.0",
                "Candidate Data-Sharing Consent",
                """
                        I agree that Springboard may show my profile to verified
                        employers as described, and share my name and contact details
                        with an employer only when I apply or accept an introduction.
        
                        Employers may see employer names, job titles, city and years
                        of experience as part of the profile information described
                        during registration.
                        """,
                """
                        Candidate Data-Sharing Consent
        
                        By accepting this consent, you agree that Springboard may show
                        your profile to verified employers for recruitment purposes.
        
                        Employers may see the following profile information:
                        - Employer names
                        - Job titles
                        - City
                        - Years of experience
        
                        Your name and contact details will be shared with an employer
                        only when you apply for a role or accept an introduction.
        
                        You can manage your profile visibility through the
                        Springboard platform.
                        """
        );

        seed(
                ConsentType.PRIVACY_POLICY,
                "P-1.0",
                "Privacy Policy",
                """
                        Springboard shows you things that are not public: employers, roles, other candidates 
                        and our coaching material. Please keep them to yourself and use them only for your own 
                        career search.
                        Your own information stays yours. You can talk about your own résumé, offers and 
                        salary with anyone you like.
                        If you break this, we may close your account. This stays in force for two years 
                        after you leave.
                        """,
                """
                        This Agreement is between [Legal entity name], [registered address] ("Springboard") 
                        and the person creating a candidate account on the Springboard platform (you). 
                        You accept it by ticking the box at sign-up. Springboard records the time and the 
                        version you accepted.
                        
                        1. What counts as Confidential Information
                        
                        1.1 Anything you learn through Springboard that is not public, including:
                        (a)details of employers, roles and openings that are not publicly advertised, 
                        and anything an employer tells you through the platform;
                        (b)the identity, profile or any information about other candidates;
                        (c)Springboard`s coaching content, assessments, templates, methods and internal processes; and
                        (d)communications from Springboard team members or employers, unless they say otherwise.
                        
                        1.2 It does not include your own information, such as your résumé, profile, feedback 
                        you received about yourself, or offers made to you.
                        
                        
                        2. What you agree to do
                        
                        2.1 Use Confidential Information only for your own career search and development.
                        2.2 Not share it with anyone else, and not copy, screenshot, scrape, download in bulk 
                        or republish it, including on social media or messaging groups.
                        
                        2.3 Not use another candidate's information to contact them, recruit them or for any 
                        purpose except where they have chosen to connect with you.
                        2.4 Keep your account details private and tell us promptly if you think someone else 
                        has accessed your account.
                        
                        3. What is not restricted
                        
                        3.1 Information that is, or becomes, public without your fault; information you already 
                        knew; information you received lawfully from someone else; and information you must 
                        disclose by law or court order(tell us first where the law allows).
                        
                        3.2 You may always discuss your own profile, applications, interviews, offers and 
                        compensation with anyone, including your family, mentors, advisers and other employers.
                        
                        4. How long it lasts
                        
                        4.1 This Agreement applies while you hold an account and for two (2) years after it 
                        is closed. Obligations about other candidates; personal information continue for as 
                        long as you hold that information.
                        
                        5. Closing your account
                        
                        5.1 When your account closes, you will delete any Confidential Information you saved 
                        outside the platform.
                        
                        6. If the Agreement is broken
                        6.1 Springboard may suspend or close your account and remove your profile from search.
                        6.2 Because disclosure can cause harm that money cannot repair, Springboard may also 
                        seek a court order to stop a breach. 
                        
                        7. General
                        7.1 This Agreement is governed by the laws of India. The courts at [Bengaluru] have 
                        exclusive jurisdiction.
                        7.2 Springboard may update this Agreement. We will tell you before a new version applies, 
                        and you will be asked to accept it again.
                        7.3 Nothing here is a contract of employment, and Springboard does not guarantee 
                        any job or outcome.
                        """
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
