package org.wilsonks.backend.employer.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.employer.dto.EmployerJobRequest;
import org.wilsonks.backend.employer.dto.EmployerJobResponse;
import org.wilsonks.backend.employer.service.EmployerJobService;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/employers/me/engagements/{engagementId}/jobs")
@RequiredArgsConstructor
public class EmployerJobController {

    private final EmployerJobService employerJobService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EmployerJobResponse createJob(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID engagementId,
            @RequestBody EmployerJobRequest request
    ) {
        return employerJobService.create(
                userId,
                engagementId,
                request
        );
    }

    @GetMapping
    public List<EmployerJobResponse> getJobs(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID engagementId
    ) {
        return employerJobService.getJobs(userId, engagementId);
    }

    @PutMapping("/{jobId}")
    public EmployerJobResponse updateJob(
            @AuthenticationPrincipal UUID userId,
            @PathVariable UUID engagementId,
            @PathVariable UUID jobId,
            @RequestBody EmployerJobRequest request
    ) {
        return employerJobService.update(userId, engagementId, jobId, request);
    }
}