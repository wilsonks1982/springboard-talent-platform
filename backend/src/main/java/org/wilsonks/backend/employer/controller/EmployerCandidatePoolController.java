package org.wilsonks.backend.employer.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.employer.dto.EmployerCandidatePoolResult;
import org.wilsonks.backend.employer.service.EmployerCandidatePoolService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/employers/me/engagements/{engagementId}/candidate-pool")
@RequiredArgsConstructor
public class EmployerCandidatePoolController {

    private final EmployerCandidatePoolService candidatePoolService;

    @GetMapping
    public Page<EmployerCandidatePoolResult> search(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID engagementId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String desiredTitle,
            @RequestParam(required = false) Integer noticePeriodMax,
            @RequestParam(defaultValue = "NEWEST") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        return candidatePoolService.search(
                userId,
                engagementId,
                q,
                location,
                desiredTitle,
                noticePeriodMax,
                sort,
                page,
                size
        );
    }
}