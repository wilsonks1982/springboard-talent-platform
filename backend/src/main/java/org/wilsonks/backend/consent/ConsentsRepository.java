package org.wilsonks.backend.consent;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ConsentsRepository extends JpaRepository<Consent,UUID>{
    boolean existsByUserUserIdAndDocumentType(UUID id, ConsentType type);
    boolean existsByUserUserIdAndDocumentTypeAndDocumentVersion(UUID id, ConsentType type, String version);
}