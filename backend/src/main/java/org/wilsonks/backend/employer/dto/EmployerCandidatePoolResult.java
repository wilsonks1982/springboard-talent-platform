package org.wilsonks.backend.employer.dto;

import java.util.List;

public record EmployerCandidatePoolResult(
        String candidateReference,
        String fullName,
        String city,
        String stateCountry,
        String desiredTitle,
        String functionalArea,
        Integer noticePeriod,
        String readyFromDate,
        String visibilityMode,
        String verificationLabel,
        List<String> skills,
        List<ExperienceSummary> experience,
        List<EducationSummary> education,
        boolean resumeAvailable
) {

    public record ExperienceSummary(
            String jobTitle,
            String startDate,
            String endDate,
            String description
    ) {}

    public record EducationSummary(
            String degree,
            String institution,
            String fieldOfStudy,
            Integer yearOfPassing
    ) {}
}