
package org.wilsonks.backend.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/employers/verifications")
@RequiredArgsConstructor
public class AdminEmployerVerificationController {

    private final AdminEmployerVerificationService verificationService;

    @GetMapping("/pending")
    public List<AdminEmployerVerificationQueueResponse> getPendingVerifications() {
        return verificationService.getPendingVerifications();
    }

    @GetMapping("/pending/count")
    public long getPendingVerificationCount() {
        return verificationService.getPendingVerificationCount();
    }

    @GetMapping("/active")
    public List<AdminEmployerVerificationQueueResponse> getActiveEngagements() {
        return verificationService.getActiveEngagements();
    }

    @GetMapping("/active/count")
    public long getActiveEngagementCount() {
        return verificationService.getActiveEngagementCount();
    }

    @GetMapping("/suspended")
    public List<AdminEmployerVerificationQueueResponse> getSuspendedEngagements() {
        return verificationService.getSuspendedEngagements();
    }

    @GetMapping("/suspended/count")
    public long getSuspendedEngagementCount() {
        return verificationService.getSuspendedEngagementCount();
    }

    @GetMapping("/{engagementId}")
    public AdminEmployerVerificationDetailsResponse getVerificationDetails(
            @PathVariable UUID engagementId
    ) {
        return verificationService.getVerificationDetails(engagementId);
    }

    @PutMapping("/{engagementId}/approve")
    public void approveEngagement(
            @PathVariable UUID engagementId,
            @Valid @RequestBody AdminApproveEmployerEngagementRequest request,
            Authentication authentication
    ) {
        UUID adminUserId = (UUID) authentication.getPrincipal();

        verificationService.approveEngagement(
                engagementId,
                adminUserId,
                request
        );
    }

    @PutMapping("/{engagementId}/suspend")
    public void suspendEngagement(
            @PathVariable UUID engagementId,
            @Valid @RequestBody AdminSuspendEmployerEngagementRequest request,
            Authentication authentication
    ) {
        UUID adminUserId = (UUID) authentication.getPrincipal();

        verificationService.suspendEngagement(
                engagementId,
                adminUserId,
                request
        );
    }

    @PutMapping("/{engagementId}/reinstate")
    public void reinstateEngagement(
            @PathVariable UUID engagementId,
            Authentication authentication
    ) {
        UUID adminUserId = (UUID) authentication.getPrincipal();

        verificationService.reinstateEngagement(
                engagementId,
                adminUserId
        );
    }
}
