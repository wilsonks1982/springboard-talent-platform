package org.wilsonks.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.wilsonks.backend.domain.CandidateIntent;

import java.util.Optional;
import java.util.UUID;

public interface CandidateIntentRepository
        extends JpaRepository<CandidateIntent, UUID> {

    Optional<CandidateIntent> findByCandidateUserId(UUID userId);
}
