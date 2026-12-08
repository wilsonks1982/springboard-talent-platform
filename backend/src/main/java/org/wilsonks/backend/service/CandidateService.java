package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.dto.CandidateDocumentResponse;
import org.wilsonks.backend.dto.CandidateResponse;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;
import org.wilsonks.backend.domain.enums.ProfileVisibilityMode;
import org.wilsonks.backend.dto.requests.ProfileVisibilityRequest;
import org.wilsonks.backend.dto.responses.ProfileVisibilityResponse;
import org.wilsonks.backend.domain.*;
import org.wilsonks.backend.domain.enums.ProfilePublicationStatus;
import org.wilsonks.backend.dto.responses.PublishProfileResponse;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CandidateService {

    private final CandidatesRepository candidatesRepo;
    private final CandidateDocumentRepository documentsRepo;

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "(?i)\\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}\\b"
    );

    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(?<!\\d)(?:\\+?\\d{1,3}[\\s().-]?)?(?:\\d[\\s().-]?){9,12}(?!\\d)"
    );

    @Transactional
    public PublishProfileResponse publishMyProfile(UUID userId) {

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found.")
                );

        List<String> errors = validateForPublication(candidate);

        if (!errors.isEmpty()) {
            return new PublishProfileResponse(
                    false,
                    ProfilePublicationStatus.DRAFT.name(),
                    errors,
                    candidate.getPublishedAt()
            );
        }

        OffsetDateTime now = OffsetDateTime.now();

        candidate.setPublicationStatus(ProfilePublicationStatus.PUBLISHED);
        candidate.setPublishedAt(now);

        // Clear previous admin unpublication feedback after successful republishing.
        candidate.setUnpublishNote(null);
        candidate.setUnpublishSection(null);
        candidate.setUnpublishedAt(null);

        return new PublishProfileResponse(
                true,
                ProfilePublicationStatus.PUBLISHED.name(),
                List.of(),
                now
        );
    }

    private List<String> validateForPublication(Candidate candidate) {

        List<String> errors = new ArrayList<>();

        if (!candidate.getUser().isEmailVerified()) {
            errors.add("Verify your email address before publishing your profile.");
        }

        checkPii(errors, "Current challenge", candidate.getCurrentChallenge());
        checkPii(errors, "Growth aspiration", candidate.getGrowthAspiration());
        checkPii(errors, "Profile summary", candidate.getPlainLanguagePitch());
        checkPii(errors, "Functional area", candidate.getFunctionalArea());
        checkPii(errors, "Desired job title", candidate.getDesiredTitle());

        if (candidate.getExperiences() != null) {
            for (int i = 0; i < candidate.getExperiences().size(); i++) {
                CandidateExperience experience = candidate.getExperiences().get(i);

                checkPii(errors, "Experience " + (i + 1) + " description",
                        experience.getDescription());

                checkPii(errors, "Experience " + (i + 1) + " company",
                        experience.getCompanyName());

                checkPii(errors, "Experience " + (i + 1) + " job title",
                        experience.getJobTitle());
            }
        }

        if (candidate.getEducation() != null) {
            for (int i = 0; i < candidate.getEducation().size(); i++) {
                CandidateEducation education = candidate.getEducation().get(i);

                checkPii(errors, "Education " + (i + 1) + " institution",
                        education.getInstitution());

                checkPii(errors, "Education " + (i + 1) + " degree",
                        education.getDegree());

                checkPii(errors, "Education " + (i + 1) + " field of study",
                        education.getFieldOfStudy());
            }
        }

        if (candidate.getCertifications() != null) {
            for (int i = 0; i < candidate.getCertifications().size(); i++) {
                CandidateCertification certification =
                        candidate.getCertifications().get(i);

                checkPii(errors, "Certification " + (i + 1) + " name",
                        certification.getName());

                checkPii(errors, "Certification " + (i + 1) + " description",
                        certification.getDescription());

                checkPii(errors, "Certification " + (i + 1) + " organization",
                        certification.getIssuingOrganization());
            }
        }

        if (candidate.getAchievements() != null) {
            for (int i = 0; i < candidate.getAchievements().size(); i++) {
                CandidateAchievement achievement =
                        candidate.getAchievements().get(i);

                checkPii(errors, "Achievement " + (i + 1) + " title",
                        achievement.getTitle());

                checkPii(errors, "Achievement " + (i + 1) + " description",
                        achievement.getDescription());
            }
        }

        checkListForPii(errors, "Desired industries",
                candidate.getDesiredIndustries());

        checkListForPii(errors, "Desired locations",
                candidate.getDesiredLocations());

        checkListForPii(errors, "Languages",
                candidate.getLanguages());

        return errors;
    }

    private void checkListForPii(
            List<String> errors,
            String section,
            List<String> values
    ) {
        if (values == null) {
            return;
        }

        for (String value : values) {
            checkPii(errors, section, value);
        }
    }

    private void checkPii(
            List<String> errors,
            String field,
            String value
    ) {
        if (value == null || value.isBlank()) {
            return;
        }

        if (EMAIL_PATTERN.matcher(value).find()) {
            errors.add(field + " contains an email address. Remove personal contact information.");
        }

        if (PHONE_PATTERN.matcher(value).find()) {
            errors.add(field + " may contain a phone number. Remove personal contact information.");
        }
    }

    @Transactional(readOnly = true)
    public CandidateResponse getMyProfile(UUID userId) {
        Candidate candidate = candidatesRepo.findById(userId).orElseThrow(() -> new IllegalArgumentException("Candidate profile not found."));

        CandidateDocumentResponse resume =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                                candidate.getUser().getUserId(),
                                DocumentType.RESUME)
                        .map(CandidateDocumentResponse::of)
                        .orElse(null);

        return CandidateResponse.of(candidate, resume);
    }

    @Transactional(readOnly = true)
    public Candidate getCandidateByUserId(UUID userId) {
        return candidatesRepo.findById(userId).orElseThrow(() -> new IllegalArgumentException("Candidate profile not found."));
    }

    @Transactional(readOnly = true)
    public ProfileVisibilityResponse getMyVisibility(UUID userId) {

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found.")
                );

        ProfileVisibilityMode visibilityMode =
                candidate.getVisibilityMode() != null
                        ? candidate.getVisibilityMode()
                        : ProfileVisibilityMode.PRIVATE;

        return new ProfileVisibilityResponse(
                visibilityMode,
                candidate.getVisibilityConfiguredAt()
        );
    }

    @Transactional
    public ProfileVisibilityResponse updateMyVisibility(
            UUID userId,
            ProfileVisibilityRequest request
    ) {

        if (request == null || request.visibilityMode() == null) {
            throw new IllegalArgumentException(
                    "Visibility mode is required."
            );
        }

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found.")
                );

        candidate.setVisibilityMode(request.visibilityMode());
        candidate.setVisibilityConfiguredAt(OffsetDateTime.now());

        return new ProfileVisibilityResponse(
                candidate.getVisibilityMode(),
                candidate.getVisibilityConfiguredAt()
        );
    }
}