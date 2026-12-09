package org.wilsonks.backend.admin;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.dto.CandidateResponse;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/candidates")
@RequiredArgsConstructor
public class AdminCandidateController {

    private final AdminCandidateService adminCandidateService;

    /** Existing endpoint retained for backward compatibility. */
    @GetMapping
    public List<AdminCandidateResponse> getAllCandidates() {
        return adminCandidateService.getAllCandidates();
    }

    /** Directory search endpoint. Defaults to 25 results per page. */
    @GetMapping("/directory")
    public Page<AdminCandidateResponse> searchDirectory(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String publicationStatus,
            @RequestParam(required = false) String employmentVerificationStatus,
            @RequestParam(required = false) String profileVisibility,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) String referringPartner,
            @RequestParam(required = false) LocalDate registeredFrom,
            @RequestParam(required = false) LocalDate registeredTo,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "25") int size
    ) {
        AdminCandidateDirectoryFilter filter = new AdminCandidateDirectoryFilter(
                q, publicationStatus, employmentVerificationStatus,
                profileVisibility, source, referringPartner,
                registeredFrom, registeredTo
        );
        return adminCandidateService.searchDirectory(filter, page, size);
    }

    @GetMapping("/{candidateId}")
    public AdminCandidateResponse getCandidate(@PathVariable UUID candidateId) {
        return adminCandidateService.getCandidate(candidateId);
    }

    @GetMapping("/{candidateId}/profile")
    public CandidateResponse getCandidateProfile(@PathVariable UUID candidateId) {
        return adminCandidateService.getCandidateProfile(candidateId);
    }

    @GetMapping("/{candidateId}/resume")
    public ResponseEntity<Resource> downloadResume(@PathVariable UUID candidateId)
            throws IOException {
        Resource resource = adminCandidateService.downloadResume(candidateId);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"Resume.pdf\"")
                .body(resource);
    }

    @PutMapping("/{candidateId}/unpublish")
    public AdminCandidateResponse unpublishCandidate(
            @PathVariable UUID candidateId,
            @Valid @RequestBody AdminUnpublishCandidateRequest request
    ) {
        return adminCandidateService.unpublishCandidate(candidateId, request);
    }
}
