
package org.wilsonks.backend.employer.repository;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.wilsonks.backend.employer.domain.EmployerEngagement;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployerEngagementRepository
        extends JpaRepository<EmployerEngagement, UUID> {

    List<EmployerEngagement> findByCompanyCompanyId(UUID companyId);

    boolean existsByCompanyCompanyIdAndEngagementType(
            UUID companyId,
            EmployerEngagementType engagementType
    );

    List<EmployerEngagement> findByCompanyCompanyIdIn(
            Collection<UUID> companyIds
    );

    @EntityGraph(attributePaths = {"company"})
    List<EmployerEngagement> findByEngagementStatusOrderByCreatedAtAsc(
            EmployerEngagementStatus engagementStatus
    );

    long countByEngagementStatus(EmployerEngagementStatus engagementStatus);

    @EntityGraph(attributePaths = {"company"})
    Optional<EmployerEngagement> findByEngagementId(UUID engagementId);
}
