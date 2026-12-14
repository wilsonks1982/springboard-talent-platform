
package org.wilsonks.backend.employer.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.FunctionTag;
import org.wilsonks.backend.domain.SkillTag;
import org.wilsonks.backend.domain.enums.WorkAuthorization;
import org.wilsonks.backend.employer.domain.EmployerEngagement;
import org.wilsonks.backend.employer.domain.EmployerJob;
import org.wilsonks.backend.employer.domain.EmployerMembership;
import org.wilsonks.backend.employer.domain.enums.*;
import org.wilsonks.backend.employer.dto.EmployerJobRequest;
import org.wilsonks.backend.employer.dto.EmployerJobResponse;
import org.wilsonks.backend.employer.repository.*;
import org.wilsonks.backend.domain.FunctionTag;
import org.wilsonks.backend.domain.SkillTag;
import org.wilsonks.backend.repository.FunctionTagRepository;
import org.wilsonks.backend.repository.SkillTagRepository;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployerJobService {

    private final EmployerJobRepository jobRepository;
    private final EmployerEngagementRepository engagementRepository;
    private final EmployerMembershipRepository membershipRepository;
    private final FunctionTagRepository functionTagRepository;
    private final SkillTagRepository skillTagRepository;

    @Transactional
    public EmployerJobResponse create(
            UUID userId,
            UUID engagementId,
            EmployerJobRequest request
    ) {

        EmployerMembership membership = membershipRepository
                .findByUserUserId(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Employer membership not found."));

        if (!membership.isActive()) {
            throw new IllegalStateException("Employer membership is inactive.");
        }

        if (membership.getCompany() == null) {
            throw new IllegalStateException(
                    "Employer company is not associated with this membership.");
        }

        if (membership.getRole() != EmployerMembershipRole.COMPANY_ADMIN) {
            throw new IllegalStateException(
                    "Only the company administrator can create jobs at this stage.");
        }

        EmployerEngagement engagement = engagementRepository
                .findByEngagementId(engagementId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Engagement not found."));

        if (!engagement.getCompany().getCompanyId()
                .equals(membership.getCompany().getCompanyId())) {
            throw new IllegalStateException(
                    "This engagement does not belong to your company.");
        }

        if (engagement.getEngagementType()
                != EmployerEngagementType.HIRING_TALENT_SEARCH) {
            throw new IllegalStateException(
                    "Jobs can only be created under Hiring & Talent Search engagements.");
        }

        if (engagement.getEngagementStatus()
                != EmployerEngagementStatus.ACTIVE) {
            throw new IllegalStateException(
                    "The engagement must be active before creating jobs.");
        }

        validateRequest(request);

        EmployerJob job = new EmployerJob();

        job.setEngagement(engagement);
        job.setJobTitle(request.jobTitle().trim());
        job.setRoleDescription(request.roleDescription().trim());
        job.setQualificationsNeeded(request.qualificationsNeeded().trim());

        job.setCompensationMin(request.compensationMin());
        job.setCompensationMax(request.compensationMax());

        job.setBenefitsOffered(
                request.benefitsOffered() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(request.benefitsOffered())
        );

        job.setJobLocation(request.jobLocation());
        job.setWorkMode(request.workMode());
        job.setMinimumYearsExperience(request.minimumYearsExperience());

        if (request.requiredFunctionId() != null) {
            FunctionTag functionTag = functionTagRepository
                    .findById(request.requiredFunctionId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Function tag not found."));

            if (!functionTag.isActive()) {
                throw new IllegalArgumentException(
                        "Selected function tag is inactive.");
            }

            job.setRequiredFunction(functionTag);
        }

        Set<SkillTag> skills = new HashSet<>();

        if (request.mustHaveSkillIds() != null
                && !request.mustHaveSkillIds().isEmpty()) {

            Set<UUID> requestedSkillIds =
                    new HashSet<>(request.mustHaveSkillIds());

            List<SkillTag> foundSkills =
                    skillTagRepository.findAllById(requestedSkillIds);

            if (foundSkills.size() != requestedSkillIds.size()) {
                throw new IllegalArgumentException(
                        "One or more selected skill tags were not found.");
            }

            if (foundSkills.stream().anyMatch(skill -> !skill.isActive())) {
                throw new IllegalArgumentException(
                        "One or more selected skill tags are inactive.");
            }

            skills.addAll(foundSkills);
        }

        job.setMustHaveSkills(skills);

        job.setRequiredBehaviors(
                request.requiredBehaviors() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(request.requiredBehaviors())
        );

        job.setRequiredCareerStage(request.requiredCareerStage());
        job.setRequiredWorkAuthorization(
                request.requiredWorkAuthorization());

        // Every newly created job starts as Draft.
        job.setJobStatus(EmployerJobStatus.DRAFT);

        EmployerJob savedJob = jobRepository.save(job);

        return toResponse(savedJob);
    }


    @Transactional(readOnly = true)
    public List<EmployerJobResponse> getJobs(
            UUID userId,
            UUID engagementId
    ) {
        EmployerMembership membership = getAuthorizedMembership(userId);

        EmployerEngagement engagement = getAuthorizedEngagement(
                membership,
                engagementId
        );

        return jobRepository
                .findByEngagementEngagementId(engagement.getEngagementId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public EmployerJobResponse update(
            UUID userId,
            UUID engagementId,
            UUID jobId,
            EmployerJobRequest request
    ) {
        EmployerMembership membership = getAuthorizedMembership(userId);

        EmployerEngagement engagement = getAuthorizedEngagement(
                membership,
                engagementId
        );

        EmployerJob job = jobRepository
                .findByJobIdAndEngagementEngagementId(jobId, engagementId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Job not found."));

        validateRequest(request);

        job.setJobTitle(request.jobTitle().trim());
        job.setRoleDescription(request.roleDescription().trim());
        job.setQualificationsNeeded(request.qualificationsNeeded().trim());

        job.setCompensationMin(request.compensationMin());
        job.setCompensationMax(request.compensationMax());

        job.setBenefitsOffered(
                request.benefitsOffered() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(request.benefitsOffered())
        );

        job.setJobLocation(request.jobLocation());
        job.setWorkMode(request.workMode());
        job.setMinimumYearsExperience(request.minimumYearsExperience());

        FunctionTag functionTag = null;

        if (request.requiredFunctionId() != null) {
            functionTag = functionTagRepository
                    .findById(request.requiredFunctionId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Function tag not found."));

            if (!functionTag.isActive()) {
                throw new IllegalArgumentException(
                        "Selected function tag is inactive.");
            }
        }

        job.setRequiredFunction(functionTag);

        Set<SkillTag> skills = new HashSet<>();

        if (request.mustHaveSkillIds() != null
                && !request.mustHaveSkillIds().isEmpty()) {

            Set<UUID> requestedSkillIds =
                    new HashSet<>(request.mustHaveSkillIds());

            List<SkillTag> foundSkills =
                    skillTagRepository.findAllById(requestedSkillIds);

            if (foundSkills.size() != requestedSkillIds.size()) {
                throw new IllegalArgumentException(
                        "One or more selected skill tags were not found.");
            }

            if (foundSkills.stream().anyMatch(skill -> !skill.isActive())) {
                throw new IllegalArgumentException(
                        "One or more selected skill tags are inactive.");
            }

            skills.addAll(foundSkills);
        }

        job.setMustHaveSkills(skills);

        job.setRequiredBehaviors(
                request.requiredBehaviors() == null
                        ? new ArrayList<>()
                        : new ArrayList<>(request.requiredBehaviors())
        );

        job.setRequiredCareerStage(request.requiredCareerStage());
        job.setRequiredWorkAuthorization(
                request.requiredWorkAuthorization()
        );

        // Preserve job status, closure details and creation timestamp.
        EmployerJob savedJob = jobRepository.save(job);

        return toResponse(savedJob);
    }

    private EmployerMembership getAuthorizedMembership(UUID userId) {

        EmployerMembership membership = membershipRepository
                .findByUserUserId(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Employer membership not found."));

        if (!membership.isActive()) {
            throw new IllegalStateException("Employer membership is inactive.");
        }

        if (membership.getCompany() == null) {
            throw new IllegalStateException(
                    "Employer company is not associated with this membership.");
        }

        if (membership.getRole() != EmployerMembershipRole.COMPANY_ADMIN) {
            throw new IllegalStateException(
                    "Only the company administrator can manage jobs at this stage.");
        }

        return membership;
    }

    private EmployerEngagement getAuthorizedEngagement(
            EmployerMembership membership,
            UUID engagementId
    ) {
        EmployerEngagement engagement = engagementRepository
                .findByEngagementId(engagementId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Engagement not found."));

        if (!engagement.getCompany().getCompanyId()
                .equals(membership.getCompany().getCompanyId())) {
            throw new IllegalStateException(
                    "This engagement does not belong to your company.");
        }

        if (engagement.getEngagementType()
                != EmployerEngagementType.HIRING_TALENT_SEARCH) {
            throw new IllegalStateException(
                    "This is not a Hiring & Talent Search engagement.");
        }

        return engagement;
    }

    private void validateRequest(EmployerJobRequest request) {

        if (request.compensationMin()
                .compareTo(request.compensationMax()) > 0) {
            throw new IllegalArgumentException(
                    "Minimum compensation cannot exceed maximum compensation.");
        }

        if (request.minimumYearsExperience() != null
                && request.minimumYearsExperience() < 0) {
            throw new IllegalArgumentException(
                    "Minimum years of experience cannot be negative.");
        }
    }

    private EmployerJobResponse toResponse(EmployerJob job) {

        FunctionTag function = job.getRequiredFunction();

        List<SkillTag> skills = new ArrayList<>(job.getMustHaveSkills());

        return new EmployerJobResponse(
                job.getJobId(),
                job.getEngagement().getEngagementId(),
                job.getJobTitle(),
                job.getRoleDescription(),
                job.getQualificationsNeeded(),
                job.getCompensationMin(),
                job.getCompensationMax(),
                job.getBenefitsOffered(),
                job.getJobLocation(),
                job.getWorkMode(),
                job.getMinimumYearsExperience(),
                function != null ? function.getId() : null,
                function != null ? function.getName() : null,
                skills.stream().map(SkillTag::getId).toList(),
                skills.stream().map(SkillTag::getName).toList(),
                job.getRequiredBehaviors(),
                job.getRequiredCareerStage(),
                job.getRequiredWorkAuthorization(),
                job.getJobStatus(),
                job.getCreatedAt(),
                job.getUpdatedAt()
        );
    }
}
