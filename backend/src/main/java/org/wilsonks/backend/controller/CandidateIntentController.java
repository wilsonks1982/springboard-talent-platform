
package org.wilsonks.backend.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.dto.requests.CandidateIntentRequest;
import org.wilsonks.backend.dto.responses.CandidateIntentResponse;
import org.wilsonks.backend.service.CandidateIntentService;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/candidates/me/intent")
@RequiredArgsConstructor
public class CandidateIntentController {

    private final CandidateIntentService service;

    @GetMapping
    public CandidateIntentResponse get(
            @AuthenticationPrincipal UUID userId
    ) {
        return service.get(userId);
    }

    @PutMapping
    public CandidateIntentResponse update(
            @AuthenticationPrincipal UUID userId,
            @Valid @RequestBody CandidateIntentRequest request
    ) {
        return service.update(userId, request);
    }
}
