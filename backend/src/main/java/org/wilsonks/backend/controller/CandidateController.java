package org.wilsonks.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.dto.CandidateResponse;
import org.wilsonks.backend.service.CandidateService;

import org.wilsonks.backend.dto.requests.ProfileVisibilityRequest;
import org.wilsonks.backend.dto.responses.ProfileVisibilityResponse;
import org.wilsonks.backend.dto.responses.PublishProfileResponse;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/candidates")
@RequiredArgsConstructor
public class CandidateController {

    private final CandidateService candidateService;

    @GetMapping("/me")
    public CandidateResponse getMyProfile(Authentication authentication) {

        UUID userId = (UUID) authentication.getPrincipal();

        return candidateService.getMyProfile(userId);
    }

    @PostMapping("/me/publish")
    public PublishProfileResponse publishMyProfile(
            Authentication authentication
    ) {
        UUID userId = (UUID) authentication.getPrincipal();

        return candidateService.publishMyProfile(userId);
    }

    @GetMapping("/me/visibility")
    public ProfileVisibilityResponse getMyVisibility(
            Authentication authentication
    ) {

        UUID userId = (UUID) authentication.getPrincipal();

        return candidateService.getMyVisibility(userId);
    }

    @PutMapping("/me/visibility")
    public ProfileVisibilityResponse updateMyVisibility(
            Authentication authentication,
            @RequestBody ProfileVisibilityRequest request
    ) {

        UUID userId = (UUID) authentication.getPrincipal();

        return candidateService.updateMyVisibility(userId, request);
    }
}