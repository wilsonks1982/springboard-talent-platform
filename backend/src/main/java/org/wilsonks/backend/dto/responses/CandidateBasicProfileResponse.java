
package org.wilsonks.backend.dto.responses;

import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.NonEmploymentReason;

import java.time.LocalDate;
import java.time.ZoneId;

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
        LocalDate plannedSabbaticalStartDate,

        // Change 5: Serving notice details
        Boolean servingNotice,
        LocalDate servingNoticeLastWorkingDate,
        Boolean servingNoticeDatePassed,
        Boolean relievingLetterRequired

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
                candidate.getPlannedSabbaticalStartDate(),

                Boolean.TRUE.equals(candidate.getServingNotice()),
                candidate.getServingNoticeLastWorkingDate(),
                Boolean.TRUE.equals(candidate.getServingNotice())
                        && candidate.getServingNoticeLastWorkingDate() != null
                        && candidate.getServingNoticeLastWorkingDate()
                        .isBefore(LocalDate.now(ZoneId.of("Asia/Kolkata"))),
                situation == EmploymentSituation.IMPACTED_BY_LAYOFF
                        || situation == EmploymentSituation.ON_SABBATICAL
        );
    }

    private static boolean isCurrentlyEmployed(
            EmploymentSituation situation
    ) {
        return situation == EmploymentSituation.CURRENTLY_EMPLOYED
                || situation == EmploymentSituation.PLANNING_SABBATICAL;
    }
}
