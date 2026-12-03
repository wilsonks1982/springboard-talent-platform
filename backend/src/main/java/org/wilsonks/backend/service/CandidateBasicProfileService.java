
package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.NonEmploymentReason;
import org.wilsonks.backend.dto.requests.CandidateBasicProfileRequest;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CandidateBasicProfileService {

    private final CandidatesRepository candidatesRepository;

    @Transactional(readOnly = true)
    public Candidate getCandidate(UUID userId) {
        return candidatesRepository.findByUserUserId(userId);
    }

    public Candidate update(
            UUID userId,
            CandidateBasicProfileRequest request
    ) {
        validateEmploymentSituation(request);

        Candidate candidate = candidatesRepository.findByUserUserId(userId);

        candidate.setFullName(request.fullName().trim());
        candidate.setPhone(request.phone().trim());
        candidate.setCity(request.city().trim());
        candidate.setStateCountry(request.stateCountry().trim());
        candidate.setLinkedinUrl(clean(request.linkedinUrl()));

        // User.employmentSituation is the single canonical employment status.
        candidate.getUser().setEmploymentSituation(
                request.employmentSituation()
        );

        // Retain the legacy field for compatibility, but never use it
        // as the source of employment status.
        candidate.setCurrentlyEmployed(
                isCurrentlyEmployed(request.employmentSituation())
        );

        candidate.setNonEmploymentReason(request.nonEmploymentReason());
        candidate.setLastWorkingDate(request.lastWorkingDate());
        candidate.setReadyFromDate(request.readyFromDate());
        candidate.setPlannedSabbaticalStartDate(
                request.plannedSabbaticalStartDate()
        );

        // Change 5: serving notice is separate from employment situation.
        boolean servingNotice = Boolean.TRUE.equals(request.servingNotice());

        if (request.employmentSituation()
                != EmploymentSituation.CURRENTLY_EMPLOYED
                && servingNotice) {
            throw new IllegalArgumentException(
                    "Serving notice is available only for candidates who are currently employed."
            );
        }

        if (servingNotice
                && request.servingNoticeLastWorkingDate() == null) {
            throw new IllegalArgumentException(
                    "Last working date is required when serving notice."
            );
        }

        if (!servingNotice
                && request.servingNoticeLastWorkingDate() != null) {
            throw new IllegalArgumentException(
                    "Last working date must be empty when not serving notice."
            );
        }

        candidate.setServingNotice(servingNotice);
        candidate.setServingNoticeLastWorkingDate(
                servingNotice
                        ? request.servingNoticeLastWorkingDate()
                        : null
        );

        // Retain the legacy column for compatibility.
        candidate.setJobSearchStatus(null);

        return candidatesRepository.save(candidate);
    }

    private void validateEmploymentSituation(
            CandidateBasicProfileRequest request
    ) {
        EmploymentSituation situation = request.employmentSituation();
        NonEmploymentReason reason = request.nonEmploymentReason();

        switch (situation) {

            case CURRENTLY_EMPLOYED -> {
                if (reason != null
                        || request.lastWorkingDate() != null
                        || request.readyFromDate() != null
                        || request.plannedSabbaticalStartDate() != null) {
                    throw new IllegalArgumentException(
                            "Employment details are not applicable for Currently Employed."
                    );
                }
            }

            case IMPACTED_BY_LAYOFF -> {
                if (reason != NonEmploymentReason.LAID_OFF
                        && reason != NonEmploymentReason.COMPANY_RESTRUCTURING) {
                    throw new IllegalArgumentException(
                            "Select Laid Off or Company Restructuring."
                    );
                }

                if (request.lastWorkingDate() == null) {
                    throw new IllegalArgumentException(
                            "Last working date is required."
                    );
                }

                if (request.readyFromDate() != null
                        || request.plannedSabbaticalStartDate() != null) {
                    throw new IllegalArgumentException(
                            "Only last working date applies to this situation."
                    );
                }
            }

            case ON_SABBATICAL -> {
                if (reason != NonEmploymentReason.SABBATICAL
                        && reason != NonEmploymentReason.CAREER_BREAK
                        && reason != NonEmploymentReason.PERSONAL_REASONS) {
                    throw new IllegalArgumentException(
                            "Select Sabbatical, Career Break or Personal Reasons."
                    );
                }

                if (request.lastWorkingDate() != null
                        || request.plannedSabbaticalStartDate() != null) {
                    throw new IllegalArgumentException(
                            "Only ready-from date applies to this situation."
                    );
                }
            }

            case PLANNING_SABBATICAL -> {
                if (reason != null
                        || request.lastWorkingDate() != null
                        || request.readyFromDate() != null) {
                    throw new IllegalArgumentException(
                            "Only planned sabbatical start date applies to this situation."
                    );
                }
            }

            default -> throw new IllegalArgumentException(
                    "Select one of the four supported employment situations."
            );
        }
    }

    private boolean isCurrentlyEmployed(
            EmploymentSituation situation
    ) {
        return situation == EmploymentSituation.CURRENTLY_EMPLOYED
                || situation == EmploymentSituation.PLANNING_SABBATICAL;
    }

    private String clean(String value) {
        if (value == null) {
            return null;
        }

        String trimmed = value.trim();
        return trimmed.isBlank() ? null : trimmed;
    }
}
