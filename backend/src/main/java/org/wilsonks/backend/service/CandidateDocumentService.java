package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.CandidateDocument;
import org.wilsonks.backend.domain.enums.DocumentType;
import org.wilsonks.backend.domain.enums.ParsingStatus;
import org.wilsonks.backend.repository.CandidateDocumentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CandidateDocumentService {

    private final CandidateDocumentRepository documentsRepo;
    private final CandidatesRepository candidatesRepo;
    private final DocumentStorageService storageService;
    private final PdfTextExtractionService pdfTextExtractionService;

    @Transactional
    public CandidateDocument uploadResume(UUID userId, MultipartFile file)
            throws IOException {
        validate(file);

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found."));

        CandidateDocument document =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                        userId, DocumentType.RESUME
                ).orElse(null);

        if (document == null) {
            document = new CandidateDocument();
            document.setCandidate(candidate);
            document.setDocumentType(DocumentType.RESUME);
            document.setParsingStatus(ParsingStatus.NOT_STARTED);
        }

        String storageKey =
                storageService.store(candidate.getUser().getEmail(), "Resume", file);

        document.setOriginalFileName(file.getOriginalFilename());
        document.setStorageKey(storageKey);
        document.setContentType(file.getContentType());
        document.setFileSize(file.getSize());
        document.setUploadedAt(OffsetDateTime.now());
        document.setParsingStatus(ParsingStatus.PROCESSING);
        document.setParsingError(null);
        document.setExtractedText(null);

        // Persist PROCESSING before extraction so the state is explicit in the database.
        CandidateDocument processingDocument = documentsRepo.saveAndFlush(document);

        try {
            Resource resumeResource = storageService.load(storageKey);
            String extractedText;

            try (var inputStream = resumeResource.getInputStream()) {
                extractedText = pdfTextExtractionService.extractText(inputStream);
            }

            if (extractedText == null || extractedText.isBlank()) {
                processingDocument.setParsingStatus(ParsingStatus.FAILED);
                processingDocument.setParsingError(
                        "No searchable text was found in this PDF. Scanned/image-only resumes require OCR."
                );
                processingDocument.setExtractedText(null);
            } else {
                processingDocument.setExtractedText(extractedText);
                processingDocument.setParsingStatus(ParsingStatus.COMPLETED);
                processingDocument.setParsingError(null);
            }
        } catch (Exception exception) {
            // Keep the uploaded resume even if text extraction fails.
            processingDocument.setExtractedText(null);
            processingDocument.setParsingStatus(ParsingStatus.FAILED);
            processingDocument.setParsingError("Resume text extraction failed: "
                    + safeParsingError(exception));
        }

        return documentsRepo.save(processingDocument);
    }

    @Transactional(readOnly = true)
    public CandidateDocument getResume(UUID userId) {
        return documentsRepo.findByCandidateUserIdAndDocumentType(
                userId, DocumentType.RESUME
        ).orElseThrow(() ->
                new IllegalArgumentException("Resume not found."));
    }

    @Transactional
    public void deleteResume(UUID userId) throws IOException {
        CandidateDocument document =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                        userId, DocumentType.RESUME
                ).orElseThrow(() ->
                        new IllegalArgumentException("Resume not found."));

        storageService.delete(document.getStorageKey());
        documentsRepo.delete(document);
    }

    @Transactional
    public CandidateDocument uploadDocument(
            UUID userId,
            DocumentType documentType,
            MultipartFile file
    ) throws IOException {

        validateEmploymentDocumentType(documentType);

        Candidate candidate = candidatesRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Candidate profile not found."));

        if (documentType == DocumentType.RELIEVING_LETTER) {
            validateRelievingLetterEligibility(candidate);
        }

        validate(file, documentType);

        CandidateDocument document =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                        userId, documentType
                ).orElse(null);

        if (document == null) {
            document = new CandidateDocument();
            document.setCandidate(candidate);
            document.setDocumentType(documentType);
            document.setParsingStatus(ParsingStatus.NOT_STARTED);
        }

        String documentName = switch (documentType) {
            case LAST_INCREMENT_LETTER -> "Last-Increment-Letter";
            case VARIABLE_PAY_LETTER -> "Variable-Pay-Letter";
            case RELIEVING_LETTER -> "Relieving-Letter";
            default -> throw new IllegalArgumentException(
                    "Unsupported employment verification document type."
            );
        };

        String oldStorageKey = document.getStorageKey();

        String storageKey = storageService.store(
                candidate.getUser().getEmail(),
                documentName,
                file
        );

        document.setOriginalFileName(file.getOriginalFilename());
        document.setStorageKey(storageKey);
        document.setContentType(file.getContentType());
        document.setFileSize(file.getSize());
        document.setUploadedAt(OffsetDateTime.now());
        document.setParsingStatus(ParsingStatus.NOT_STARTED);
        document.setParsingError(null);

        CandidateDocument saved = documentsRepo.save(document);

        if (oldStorageKey != null && !oldStorageKey.equals(storageKey)) {
            storageService.delete(oldStorageKey);
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public CandidateDocument getDocument(
            UUID userId,
            DocumentType documentType
    ) {
        validateEmploymentDocumentType(documentType);

        return documentsRepo.findByCandidateUserIdAndDocumentType(
                userId, documentType
        ).orElseThrow(() ->
                new IllegalArgumentException("Document not found."));
    }

    @Transactional
    public void deleteDocument(
            UUID userId,
            DocumentType documentType
    ) throws IOException {
        validateEmploymentDocumentType(documentType);

        CandidateDocument document =
                documentsRepo.findByCandidateUserIdAndDocumentType(
                        userId, documentType
                ).orElseThrow(() ->
                        new IllegalArgumentException("Document not found."));

        storageService.delete(document.getStorageKey());
        documentsRepo.delete(document);
    }

    private String safeParsingError(Exception exception) {
        String message = exception.getMessage();
        if (message == null || message.isBlank()) {
            return exception.getClass().getSimpleName();
        }
        String sanitized = message.replaceAll("[\\r\\n\\t]+", " ").trim();
        return sanitized.length() > 500 ? sanitized.substring(0, 500) : sanitized;
    }

    private void validateRelievingLetterEligibility(Candidate candidate) {
        if (candidate.getUser() == null
                || candidate.getUser().getEmploymentSituation() == null) {
            throw new IllegalArgumentException(
                    "Please update your employment situation before uploading a relieving letter."
            );
        }

        switch (candidate.getUser().getEmploymentSituation()) {
            case IMPACTED_BY_LAYOFF, ON_SABBATICAL -> {
                // Existing eligibility rule retained.
            }
            case CURRENTLY_EMPLOYED, PLANNING_SABBATICAL ->
                    throw new IllegalStateException(
                            "A relieving letter can only be uploaded after you confirm that you have left your employer. Please update your employment situation first."
                    );
            default -> throw new IllegalStateException(
                    "Please update your employment situation before uploading a relieving letter."
            );
        }
    }

    private void validateEmploymentDocumentType(DocumentType documentType) {
        if (documentType != DocumentType.LAST_INCREMENT_LETTER
                && documentType != DocumentType.VARIABLE_PAY_LETTER
                && documentType != DocumentType.RELIEVING_LETTER) {
            throw new IllegalArgumentException(
                    "Unsupported employment verification document type."
            );
        }
    }

    private void validate(
            MultipartFile file,
            DocumentType documentType
    ) {
        validateEmploymentDocumentType(documentType);

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Document file is required.");
        }

        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Only PDF documents are currently supported."
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Document must not exceed 5 MB."
            );
        }
    }

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Resume file is required.");
        }

        if (!"application/pdf".equalsIgnoreCase(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Only PDF resumes are currently supported."
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Resume file must not exceed 5 MB."
            );
        }
    }
}