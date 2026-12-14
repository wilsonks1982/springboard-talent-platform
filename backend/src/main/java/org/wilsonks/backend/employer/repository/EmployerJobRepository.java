package org.wilsonks.backend.employer.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.wilsonks.backend.employer.domain.EmployerJob;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployerJobRepository extends JpaRepository<EmployerJob, UUID> {

    List<EmployerJob> findByEngagementEngagementId(UUID engagementId);

    Optional<EmployerJob> findByJobIdAndEngagementEngagementId(
            UUID jobId,
            UUID engagementId
    );
}