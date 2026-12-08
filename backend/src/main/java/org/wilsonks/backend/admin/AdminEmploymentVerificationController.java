package org.wilsonks.backend.admin;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.domain.enums.DocumentType;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/employment-verifications")
@RequiredArgsConstructor
public class AdminEmploymentVerificationController {

    private final AdminEmploymentVerificationService verificationService;

    @GetMapping
    public List<AdminEmploymentVerificationSummaryResponse> getPendingVerifications() {
        return verificationService.getPendingVerifications();
    }

    @GetMapping("/{candidateId}")
    public AdminEmploymentVerificationResponse getVerification(@PathVariable UUID candidateId) {
        return verificationService.getVerification(candidateId);
    }

    @GetMapping("/{candidateId}/documents/{documentType}")
    public ResponseEntity<Resource> viewDocument(
            @PathVariable UUID candidateId,
            @PathVariable DocumentType documentType
    ) throws IOException {
        Resource resource = verificationService.loadDocument(candidateId, documentType);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + documentType.name() + ".pdf\"")
                .body(resource);
    }

    @PutMapping("/{candidateId}/verify")
    public AdminEmploymentVerificationResponse markVerified(@PathVariable UUID candidateId) {
        return verificationService.markVerified(candidateId);
    }
}
