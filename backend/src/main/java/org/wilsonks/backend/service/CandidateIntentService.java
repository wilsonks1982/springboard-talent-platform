
package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.CandidateIntent;
import org.wilsonks.backend.domain.CandidateIntentOption;
import org.wilsonks.backend.domain.enums.CandidateIntentOptionType;
import org.wilsonks.backend.dto.requests.CandidateIntentRequest;
import org.wilsonks.backend.dto.responses.CandidateIntentResponse;
import org.wilsonks.backend.repository.CandidateIntentRepository;
import org.wilsonks.backend.repository.CandidatesRepository;

import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class CandidateIntentService {

    private final CandidatesRepository candidatesRepository;
    private final CandidateIntentRepository candidateIntentRepository;

    @Transactional(readOnly = true)
    public CandidateIntentResponse get(UUID userId) {

        Candidate candidate = getCandidate(userId);

        return candidateIntentRepository
                .findByCandidateUserId(candidate.getUserId())
                .map(this::toResponse)
                .orElseGet(() ->
                        new CandidateIntentResponse(Set.of(), "DRAFT")
                );
    }

    public CandidateIntentResponse update(
            UUID userId,
            CandidateIntentRequest request
    ) {
        Set<CandidateIntentOptionType> selectedOptions =
                request == null || request.selectedOptions() == null
                        ? Set.of()
                        : request.selectedOptions();

        // Validate mutually exclusive options
        if (selectedOptions.contains(CandidateIntentOptionType.FIND_JOBS)
                && selectedOptions.contains(CandidateIntentOptionType.JUST_EXPLORING)) {
            throw new IllegalArgumentException(
                    "FIND_JOBS and JUST_EXPLORING cannot be selected together."
            );
        }

        Candidate candidate = getCandidate(userId);

        CandidateIntent intent = candidateIntentRepository
                .findByCandidateUserId(userId)
                .orElseGet(() -> {
                    CandidateIntent newIntent = new CandidateIntent();
                    newIntent.setCandidate(candidate);
                    return newIntent;
                });

        // Ensure the parent entity exists before inserting child options
        candidateIntentRepository.saveAndFlush(intent);

        // Step 1: Remove only options that are no longer selected
        intent.getOptions().removeIf(
                option -> !selectedOptions.contains(option.getOptionType())
        );

        // Step 2: Flush deletions before inserting new options.
        // This prevents the unique constraint violation.
        candidateIntentRepository.saveAndFlush(intent);

        // Step 3: Identify options that already exist
        Set<CandidateIntentOptionType> existingOptions =
                intent.getOptions()
                        .stream()
                        .map(CandidateIntentOption::getOptionType)
                        .collect(Collectors.toSet());

        // Step 4: Insert only missing options
        for (CandidateIntentOptionType optionType : selectedOptions) {

            if (!existingOptions.contains(optionType)) {
                CandidateIntentOption option = new CandidateIntentOption();
                option.setCandidateIntent(intent);
                option.setOptionType(optionType);

                intent.getOptions().add(option);
            }
        }

        // Step 5: Persist newly added options
        candidateIntentRepository.saveAndFlush(intent);

        return toResponse(intent);
    }

    private Candidate getCandidate(UUID userId) {

        Candidate candidate =
                candidatesRepository.findByUserUserId(userId);

        if (candidate == null) {
            throw new IllegalArgumentException(
                    "Candidate profile not found for user."
            );
        }

        return candidate;
    }

    private void validateOptions(
            Set<CandidateIntentOptionType> options
    ) {

        if (options.contains(CandidateIntentOptionType.FIND_JOBS)
                && options.contains(
                CandidateIntentOptionType.JUST_EXPLORING
        )) {

            throw new IllegalArgumentException(
                    "Find jobs and Just exploring cannot be selected together."
            );
        }
    }

    private CandidateIntentResponse toResponse(
            CandidateIntent intent
    ) {

        Set<CandidateIntentOptionType> options =
                intent.getOptions()
                        .stream()
                        .map(CandidateIntentOption::getOptionType)
                        .collect(Collectors.toSet());

        return new CandidateIntentResponse(
                options,
                "DRAFT"
        );
    }
}
