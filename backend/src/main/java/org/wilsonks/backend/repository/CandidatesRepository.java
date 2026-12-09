package org.wilsonks.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.enums.EmploymentVerificationStatus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CandidatesRepository extends JpaRepository<Candidate, UUID>,
        JpaSpecificationExecutor<Candidate> {

    boolean existsByUserUserId(UUID id);
    Candidate findByUserUserId(UUID id);
    Optional<Candidate> findByUserId(UUID userId);

    List<Candidate> findByEmploymentVerificationStatusOrderByVerificationTriggeredAtAsc(
            EmploymentVerificationStatus status
    );
}
