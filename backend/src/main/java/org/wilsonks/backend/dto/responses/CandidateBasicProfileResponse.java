package org.wilsonks.backend.dto.responses;

import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.NonEmploymentReason;

import java.time.LocalDate;

public record CandidateBasicProfileResponse(

        String fullName,
        String email,
        String phone,
        String city,
        String stateCountry,
        String linkedinUrl,

        EmploymentSituation employmentSituation,
        Boolean currentlyEmployed,

        NonEmploymentReason nonEmploymentReason,
        LocalDate lastWorkingDate,
        LocalDate readyFromDate,
        LocalDate plannedSabbaticalStartDate

) {

    public static CandidateBasicProfileResponse of(Candidate candidate) {

        EmploymentSituation situation =
                candidate.getUser().getEmploymentSituation();

        return new CandidateBasicProfileResponse(
                candidate.getFullName(),
                candidate.getUser().getEmail(),
                candidate.getPhone(),
                candidate.getCity(),
                candidate.getStateCountry(),
                candidate.getLinkedinUrl(),

                situation,
                isCurrentlyEmployed(situation),

                candidate.getNonEmploymentReason(),
                candidate.getLastWorkingDate(),
                candidate.getReadyFromDate(),
                candidate.getPlannedSabbaticalStartDate()
        );
    }

    private static boolean isCurrentlyEmployed(
            EmploymentSituation situation
    ) {
        return situation == EmploymentSituation.CURRENTLY_EMPLOYED
                || situation == EmploymentSituation.PLANNING_SABBATICAL;
    }
}