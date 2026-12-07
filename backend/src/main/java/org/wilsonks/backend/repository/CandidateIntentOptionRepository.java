package org.wilsonks.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.wilsonks.backend.domain.CandidateIntentOption;

import java.util.List;
import java.util.UUID;

public interface CandidateIntentOptionRepository
        extends JpaRepository<CandidateIntentOption, UUID> {

    List<CandidateIntentOption> findAllByCandidateIntentId(UUID intentId);
}
