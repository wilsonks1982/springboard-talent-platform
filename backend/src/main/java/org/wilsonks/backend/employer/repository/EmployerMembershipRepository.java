
package org.wilsonks.backend.employer.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.wilsonks.backend.employer.domain.EmployerMembership;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployerMembershipRepository
        extends JpaRepository<EmployerMembership, UUID> {

    Optional<EmployerMembership> findByUserUserId(UUID userId);

    List<EmployerMembership>
    findByCompanyCompanyIdInAndActiveTrueOrderByCreatedAtAsc(
            Collection<UUID> companyIds
    );
}
