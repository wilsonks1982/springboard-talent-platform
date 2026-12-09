
package org.wilsonks.backend.admin;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.wilsonks.backend.employer.domain.EmployerCompany;
import org.wilsonks.backend.employer.domain.EmployerEngagement;
import org.wilsonks.backend.employer.domain.EmployerMembership;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementStatus;
import org.wilsonks.backend.employer.domain.enums.EmployerEngagementType;
import org.wilsonks.backend.employer.domain.enums.EmployerLeadSource;
import org.wilsonks.backend.employer.repository.EmployerCompanyRepository;
import org.wilsonks.backend.employer.repository.EmployerEngagementRepository;
import org.wilsonks.backend.employer.repository.EmployerMembershipRepository;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminEmployerDirectoryService {

    private final EmployerCompanyRepository companyRepository;
    private final EmployerEngagementRepository engagementRepository;
    private final EmployerMembershipRepository membershipRepository;

    @Transactional(readOnly = true)
    public Page<AdminEmployerDirectoryResponse> searchDirectory(
            AdminEmployerDirectoryFilter filter,
            int page,
            int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);

        Pageable pageable = PageRequest.of(
                safePage,
                safeSize,
                Sort.by(Sort.Direction.ASC, "companyName")
        );

        Specification<EmployerCompany> specification =
                buildSpecification(filter);

        Page<EmployerCompany> companies =
                companyRepository.findAll(specification, pageable);

        if (companies.isEmpty()) {
            return companies.map(company ->
                    toResponse(company, null, List.of()));
        }

        List<UUID> companyIds = companies.getContent()
                .stream()
                .map(EmployerCompany::getCompanyId)
                .toList();

        Map<UUID, List<EmployerEngagement>> engagementsByCompany =
                engagementRepository.findByCompanyCompanyIdIn(companyIds)
                        .stream()
                        .collect(Collectors.groupingBy(
                                engagement -> engagement.getCompany().getCompanyId()
                        ));

        Map<UUID, List<EmployerMembership>> membershipsByCompany =
                membershipRepository
                        .findByCompanyCompanyIdInAndActiveTrueOrderByCreatedAtAsc(
                                companyIds
                        )
                        .stream()
                        .collect(Collectors.groupingBy(
                                membership -> membership.getCompany().getCompanyId()
                        ));

        return companies.map(company -> {
            UUID companyId = company.getCompanyId();

            List<EmployerEngagement> engagements =
                    engagementsByCompany.getOrDefault(companyId, List.of());

            List<EmployerMembership> memberships =
                    membershipsByCompany.getOrDefault(companyId, List.of());

            OffsetDateTime registeredAt = memberships.isEmpty()
                    ? null
                    : memberships.get(0).getCreatedAt();

            List<AdminEmployerEngagementSummary> engagementSummaries =
                    engagements.stream()
                            .map(engagement ->
                                    new AdminEmployerEngagementSummary(
                                            engagement.getEngagementType(),
                                            engagement.getEngagementStatus()
                                    )
                            )
                            .toList();

            return toResponse(
                    company,
                    registeredAt,
                    engagementSummaries
            );
        });
    }

    private AdminEmployerDirectoryResponse toResponse(
            EmployerCompany company,
            OffsetDateTime registeredAt,
            List<AdminEmployerEngagementSummary> engagements
    ) {
        return new AdminEmployerDirectoryResponse(
                company.getCompanyId(),
                company.getCompanyName(),
                company.getPrimaryContactName(),
                company.getPrimaryContactEmail(),
                company.getPrimaryContactPhone(),
                company.getIndustry(),
                company.getCompanySize(),
                company.getWebsite(),
                company.isAccountActive(),
                company.getLeadSource(),
                registeredAt,
                engagements
        );
    }

    private Specification<EmployerCompany> buildSpecification(
            AdminEmployerDirectoryFilter filter
    ) {
        return (root, query, cb) -> {
            Predicate result = cb.conjunction();

            if (filter == null) {
                return result;
            }

            if (hasText(filter.q())) {
                String pattern = "%"
                        + filter.q().trim().toLowerCase(Locale.ROOT)
                        + "%";

                result = cb.and(
                        result,
                        cb.or(
                                cb.like(
                                        cb.lower(root.get("companyName")),
                                        pattern
                                ),
                                cb.like(
                                        cb.lower(root.get("primaryContactEmail")),
                                        pattern
                                )
                        )
                );
            }

            if (hasText(filter.leadSource())) {
                EmployerLeadSource source = EmployerLeadSource.valueOf(
                        filter.leadSource().trim().toUpperCase(Locale.ROOT)
                );

                result = cb.and(
                        result,
                        cb.equal(root.get("leadSource"), source)
                );
            }

            if (hasText(filter.engagementStatus())) {
                EmployerEngagementStatus status =
                        EmployerEngagementStatus.valueOf(
                                filter.engagementStatus()
                                        .trim().toUpperCase(Locale.ROOT)
                        );

                Subquery<Integer> statusQuery =
                        query.subquery(Integer.class);

                Root<EmployerEngagement> engagement =
                        statusQuery.from(EmployerEngagement.class);

                statusQuery.select(cb.literal(1));

                statusQuery.where(
                        cb.equal(
                                engagement.get("company").get("companyId"),
                                root.get("companyId")
                        ),
                        cb.equal(
                                engagement.get("engagementStatus"),
                                status
                        )
                );

                result = cb.and(
                        result,
                        cb.exists(statusQuery)
                );
            }

            if (hasText(filter.engagementType())) {
                EmployerEngagementType type =
                        EmployerEngagementType.valueOf(
                                filter.engagementType()
                                        .trim().toUpperCase(Locale.ROOT)
                        );

                Subquery<Integer> typeQuery =
                        query.subquery(Integer.class);

                Root<EmployerEngagement> engagement =
                        typeQuery.from(EmployerEngagement.class);

                typeQuery.select(cb.literal(1));

                typeQuery.where(
                        cb.equal(
                                engagement.get("company").get("companyId"),
                                root.get("companyId")
                        ),
                        cb.equal(
                                engagement.get("engagementType"),
                                type
                        )
                );

                result = cb.and(
                        result,
                        cb.exists(typeQuery)
                );
            }

            if (filter.registeredFrom() != null
                    || filter.registeredTo() != null) {

                Subquery<OffsetDateTime> registrationQuery =
                        query.subquery(OffsetDateTime.class);

                Root<EmployerMembership> membership =
                        registrationQuery.from(EmployerMembership.class);

                registrationQuery.select(
                        cb.least(
                                membership.<OffsetDateTime>get("createdAt")
                        )
                );

                registrationQuery.where(
                        cb.equal(
                                membership.get("company").get("companyId"),
                                root.get("companyId")
                        ),
                        cb.isTrue(membership.get("active"))
                );

                if (filter.registeredFrom() != null) {
                    OffsetDateTime from = filter.registeredFrom()
                            .atStartOfDay()
                            .atOffset(ZoneOffset.UTC);

                    result = cb.and(
                            result,
                            cb.greaterThanOrEqualTo(
                                    registrationQuery,
                                    from
                            )
                    );
                }

                if (filter.registeredTo() != null) {
                    OffsetDateTime untilExclusive =
                            filter.registeredTo()
                                    .plusDays(1)
                                    .atStartOfDay()
                                    .atOffset(ZoneOffset.UTC);

                    result = cb.and(
                            result,
                            cb.lessThan(
                                    registrationQuery,
                                    untilExclusive
                            )
                    );
                }
            }

            return result;
        };
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
