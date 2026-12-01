package org.wilsonks.backend.consent;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AgreementVersionRepository
        extends JpaRepository<AgreementVersion, UUID> {

    Optional<AgreementVersion> findByAgreementTypeAndStatus(
            ConsentType agreementType,
            AgreementStatus status
    );

    Optional<AgreementVersion> findByAgreementTypeAndVersion(
            ConsentType agreementType,
            String version
    );

    List<AgreementVersion> findAllByAgreementTypeOrderByCreatedAtDesc(
            ConsentType agreementType
    );

    boolean existsByAgreementTypeAndVersion(
            ConsentType agreementType,
            String version
    );
}
