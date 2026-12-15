
package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.FunctionTag;
import org.wilsonks.backend.dto.requests.CandidateCareerPreferencesRequest;
import org.wilsonks.backend.repository.CandidatesRepository;
import org.wilsonks.backend.repository.FunctionTagRepository;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class CandidateCareerPreferencesService {

    private final CandidatesRepository candidatesRepository;
    private final FunctionTagRepository functionTagRepository;

    @Transactional(readOnly = true)
    public Candidate getCandidate(UUID userId) {

        Candidate candidate =
                candidatesRepository.findByUserUserId(userId);

        if (candidate == null) {
            throw new IllegalArgumentException(
                    "Candidate profile not found for user."
            );
        }

        return candidate;
    }

    public Candidate update(
            UUID userId,
            CandidateCareerPreferencesRequest request
    ) {

        Candidate candidate =
                candidatesRepository.findByUserUserId(userId);

        if (candidate == null) {
            throw new IllegalArgumentException(
                    "Candidate profile not found for user."
            );
        }

        // Career direction: desired functions
        candidate.setDesiredFunctions(
                resolveDesiredFunctions(request.desiredFunctionIds())
        );

        // Career direction: desired career stage
        candidate.setDesiredCareerStage(
                request.desiredCareerStage()
        );

        // Candidate-declared behavior tags
        candidate.setBehaviorTags(
                request.behaviorTags() == null
                        ? new HashSet<>()
                        : new HashSet<>(request.behaviorTags())
        );

        // Career direction: management preference
        candidate.setDesiredManagementPreference(
                request.desiredManagementPreference()
        );

        // Existing career preferences
        // Preserve the legacy desired title unless a non-blank value is supplied.
        if (request.desiredTitle() != null
                && !request.desiredTitle().isBlank()) {
            candidate.setDesiredTitle(request.desiredTitle().trim());
        }

        candidate.setDesiredIndustries(
                clean(request.desiredIndustries())
        );

        candidate.setDesiredLocations(
                clean(request.desiredLocations())
        );

        candidate.setOpenToRemote(request.openToRemote());

        candidate.setReadyFromDate(request.readyFromDate());

        candidate.setWorkAuthorization(
                request.workAuthorization()
        );

        candidate.setLanguages(
                clean(request.languages())
        );

        Candidate updatedCandidate =
                candidatesRepository.save(candidate);

        candidatesRepository.flush();

        return updatedCandidate;
    }

    private Set<FunctionTag> resolveDesiredFunctions(
            List<UUID> functionIds
    ) {

        if (functionIds == null || functionIds.isEmpty()) {
            return new HashSet<>();
        }

        if (functionIds.stream().anyMatch(id -> id == null)) {
            throw new IllegalArgumentException(
                    "Function tag IDs cannot contain null values."
            );
        }

        Set<UUID> requestedIds = new HashSet<>(functionIds);

        List<FunctionTag> functions =
                functionTagRepository.findAllById(requestedIds);

        if (functions.size() != requestedIds.size()) {
            throw new IllegalArgumentException(
                    "One or more selected function tags were not found."
            );
        }

        if (functions.stream().anyMatch(function -> !function.isActive())) {
            throw new IllegalArgumentException(
                    "One or more selected function tags are inactive."
            );
        }

        return new HashSet<>(functions);
    }

    private List<String> clean(List<String> values) {

        if (values == null) {
            return new ArrayList<>();
        }

        List<String> cleaned = new ArrayList<>();

        for (String value : values) {

            if (value == null) {
                continue;
            }

            String trimmed = value.trim();

            if (!trimmed.isBlank() && !cleaned.contains(trimmed)) {
                cleaned.add(trimmed);
            }
        }

        return cleaned;
    }
}