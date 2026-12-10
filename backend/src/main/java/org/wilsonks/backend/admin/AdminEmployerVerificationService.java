
package org.wilsonks.backend.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.wilsonks.backend.employer.domain.EmployerEngagement;
import org.wilsonks.backend.employer.domain.EmployerCompany;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.repository.EmployerEngagementRepository;

import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.domain.enums.Role;
import org.wilsonks.backend.repository.UsersRepository;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminEmployerVerificationService {

    private final EmployerEngagementRepository engagementRepository;
    private final UsersRepository usersRepository;

    @Transactional(readOnly = true)
    public List<AdminEmployerVerificationQueueResponse> getPendingVerifications() {

        LocalDateTime now = LocalDateTime.now();

        return engagementRepository
                .findByEngagementStatusOrderByCreatedAtAsc(
                        EmployerEngagementStatus.PENDING_VERIFICATION
                )
                .stream()
                .map(engagement -> toQueueResponse(engagement, now))
                .toList();
    }

    @Transactional(readOnly = true)
    public long getPendingVerificationCount() {
        return engagementRepository.countByEngagementStatus(
                EmployerEngagementStatus.PENDING_VERIFICATION
        );
    }

    @Transactional(readOnly = true)
    public List<AdminEmployerVerificationQueueResponse> getActiveEngagements() {
        return getEngagementsByStatus(EmployerEngagementStatus.ACTIVE);
    }

    @Transactional(readOnly = true)
    public long getActiveEngagementCount() {
        return engagementRepository.countByEngagementStatus(
                EmployerEngagementStatus.ACTIVE
        );
    }

    @Transactional(readOnly = true)
    public List<AdminEmployerVerificationQueueResponse> getSuspendedEngagements() {
        return getEngagementsByStatus(EmployerEngagementStatus.SUSPENDED);
    }

    @Transactional(readOnly = true)
    public long getSuspendedEngagementCount() {
        return engagementRepository.countByEngagementStatus(
                EmployerEngagementStatus.SUSPENDED
        );
    }

    private List<AdminEmployerVerificationQueueResponse> getEngagementsByStatus(
            EmployerEngagementStatus status
    ) {
        LocalDateTime now = LocalDateTime.now();

        return engagementRepository
                .findByEngagementStatusOrderByCreatedAtAsc(status)
                .stream()
                .map(engagement -> toQueueResponse(engagement, now))
                .toList();
    }

    private AdminEmployerVerificationQueueResponse toQueueResponse(
            EmployerEngagement engagement,
            LocalDateTime now
    ) {
        EmployerCompany company = engagement.getCompany();

        LocalDateTime submittedAt = engagement.getCreatedAt();

        Long daysWaiting = submittedAt == null
                ? null
                : Math.max(0L, ChronoUnit.DAYS.between(submittedAt, now));

        return new AdminEmployerVerificationQueueResponse(
                engagement.getEngagementId(),
                company.getCompanyId(),
                company.getCompanyName(),
                company.getPrimaryContactName(),
                company.getPrimaryContactEmail(),
                company.getPrimaryContactPhone(),
                engagement.getEngagementType(),
                engagement.getEngagementStatus(),
                submittedAt,
                daysWaiting
        );
    }

    @Transactional(readOnly = true)
    public AdminEmployerVerificationDetailsResponse getVerificationDetails(
            UUID engagementId
    ) {
        EmployerEngagement engagement = engagementRepository
                .findByEngagementId(engagementId)
                .orElseThrow(() ->
                        new org.springframework.web.server.ResponseStatusException(
                                org.springframework.http.HttpStatus.NOT_FOUND,
                                "Employer engagement not found."
                        )
                );

        EmployerCompany company = engagement.getCompany();

        return new AdminEmployerVerificationDetailsResponse(
                engagement.getEngagementId(),
                company.getCompanyId(),
                company.getCompanyName(),
                company.getIndustry(),
                company.getCompanySize(),
                company.getWebsite(),
                company.getPrimaryContactName(),
                company.getPrimaryContactEmail(),
                company.getPrimaryContactPhone(),
                engagement.getEngagementType(),
                engagement.getContext(),
                engagement.getEngagementStatus(),
                engagement.isFeeTierAgreementAccepted(),
                engagement.getFeeTierAgreementAcceptedAt(),
                engagement.isFirstPlacementUsed(),
                engagement.getCreatedAt()
        );
    }

    @Transactional
    public void approveEngagement(
            UUID engagementId,
            UUID adminUserId,
            AdminApproveEmployerEngagementRequest request
    ) {
        EmployerEngagement engagement = getEngagement(engagementId);

        requireStatus(
                engagement,
                EmployerEngagementStatus.PENDING_VERIFICATION
        );

        User admin = getAdminUser(adminUserId);

        LocalDate approvalDate = LocalDate.now();
        LocalDate trialEndDate = null;

        if (engagement.getEngagementType()
                == org.wilsonks.backend.employer.domain.enums.EmployerEngagementType.HIRING_TALENT_SEARCH) {

            trialEndDate = request.trialEndDate() != null
                    ? request.trialEndDate()
                    : approvalDate.plusMonths(3);

            if (!trialEndDate.isAfter(approvalDate)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Trial end date must be after the approval date."
                );
            }
        }

        engagement.setEngagementStatus(EmployerEngagementStatus.ACTIVE);
        engagement.setApprovedAt(LocalDateTime.now());
        engagement.setApprovedBy(admin);
        engagement.setInternalNote(normalize(request.internalNote()));

        engagement.setTrialStartDate(
                trialEndDate == null ? null : approvalDate
        );
        engagement.setTrialEndDate(trialEndDate);

        engagementRepository.save(engagement);
    }

    @Transactional
    public void suspendEngagement(
            UUID engagementId,
            UUID adminUserId,
            AdminSuspendEmployerEngagementRequest request
    ) {
        EmployerEngagement engagement = getEngagement(engagementId);

        requireStatus(
                engagement,
                EmployerEngagementStatus.ACTIVE
        );

        User admin = getAdminUser(adminUserId);

        String reason = normalize(request.reason());

        if (reason == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Suspension reason is required."
            );
        }

        engagement.setEngagementStatus(EmployerEngagementStatus.SUSPENDED);
        engagement.setSuspendedAt(LocalDateTime.now());
        engagement.setSuspendedBy(admin);
        engagement.setSuspensionReason(reason);

        engagementRepository.save(engagement);
    }

    @Transactional
    public void reinstateEngagement(
            UUID engagementId,
            UUID adminUserId
    ) {
        EmployerEngagement engagement = getEngagement(engagementId);

        requireStatus(
                engagement,
                EmployerEngagementStatus.SUSPENDED
        );

        User admin = getAdminUser(adminUserId);

        engagement.setEngagementStatus(EmployerEngagementStatus.ACTIVE);
        engagement.setReinstatedAt(LocalDateTime.now());
        engagement.setReinstatedBy(admin);

        engagementRepository.save(engagement);
    }

    private EmployerEngagement getEngagement(UUID engagementId) {
        return engagementRepository.findByEngagementId(engagementId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employer engagement not found."
                ));
    }

    private User getAdminUser(UUID adminUserId) {
        User admin = usersRepository.findById(adminUserId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Authenticated administrator not found."
                ));

        if (admin.getRole() != Role.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only administrators can perform this action."
            );
        }

        return admin;
    }

    private void requireStatus(
            EmployerEngagement engagement,
            EmployerEngagementStatus expectedStatus
    ) {
        if (engagement.getEngagementStatus() != expectedStatus) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Engagement must be in " + expectedStatus
                            + " status to perform this action."
            );
        }
    }

    private String normalize(String value) {
        return value == null || value.isBlank()
                ? null
                : value.trim();
    }
}
