
package org.wilsonks.backend.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.wilsonks.backend.dto.CandidateResponse;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/candidates")
@RequiredArgsConstructor
public class AdminCandidateController {

    private final AdminCandidateService adminCandidateService;

    @GetMapping
    public List<AdminCandidateResponse> getAllCandidates() {
        return adminCandidateService.getAllCandidates();
    }

    @GetMapping("/{candidateId}")
    public AdminCandidateResponse getCandidate(
            @PathVariable UUID candidateId
    ) {
        return adminCandidateService.getCandidate(candidateId);
    }

    @GetMapping("/{candidateId}/profile")
    public CandidateResponse getCandidateProfile(
            @PathVariable UUID candidateId
    ) {
        return adminCandidateService.getCandidateProfile(candidateId);
    }

    @GetMapping("/{candidateId}/resume")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable UUID candidateId
    ) throws IOException {

        Resource resource =
                adminCandidateService.downloadResume(candidateId);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"Resume.pdf\""
                )
                .body(resource);
    }

    @PutMapping("/{candidateId}/unpublish")
    public AdminCandidateResponse unpublishCandidate(
            @PathVariable UUID candidateId,
            @Valid @RequestBody AdminUnpublishCandidateRequest request
    ) {
        return adminCandidateService.unpublishCandidate(
                candidateId,
                request
        );
    }
}