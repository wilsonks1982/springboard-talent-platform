
package org.wilsonks.backend.consent;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.repository.UsersRepository;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ConsentService {

    private final ConsentsRepository consents;
    private final UsersRepository users;
    private final AgreementService agreementService;
    private final AgreementVersionRepository agreementVersions;

    @Transactional
    public void accept(UUID id, ConsentRequest request, String ip) {

        User user = users.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found."));

        AgreementVersion agreement = agreementVersions
                .findByAgreementTypeAndVersion(
                        request.documentType(),
                        request.documentVersion()
                )
                .orElse(null);

        if (agreement != null) {

            AgreementResponse current =
                    agreementService.getCurrentAgreement(request.documentType());

            if (!current.version().equals(request.documentVersion())) {
                throw new IllegalArgumentException(
                        "This agreement version is no longer active.");
            }

        } else {
            validateLegacyVersion(request);
        }

        if (consents.existsByUserUserIdAndDocumentTypeAndDocumentVersion(
                id,
                request.documentType(),
                request.documentVersion())) {
            return;
        }

        Consent consent = new Consent();

        consent.setUser(user);
        consent.setDocumentType(request.documentType());
        consent.setDocumentVersion(request.documentVersion());
        consent.setAgreementVersion(agreement);
        consent.setJurisdiction(request.jurisdiction());
        consent.setIpAddress(ip);

        consents.save(consent);
    }


    private void validateLegacyVersion(ConsentRequest request) {

        throw new IllegalArgumentException(
                "No published agreement found for: "
                        + request.documentType()
        );
    }


    @Transactional(readOnly = true)
    public List<ConsentDocument> current() {

        return List.of(
                toConsentDocument(ConsentType.NDA),
                toConsentDocument(ConsentType.DATA_SHARING),
                toConsentDocument(ConsentType.PRIVACY_POLICY),
                toConsentDocument(ConsentType.EMPLOYER_DATA)
        );
    }

    private ConsentDocument toConsentDocument(ConsentType type) {

        AgreementResponse agreement =
                agreementService.getCurrentAgreement(type);

        return new ConsentDocument(
                agreement.agreementType(),
                agreement.version(),
                "IN",
                true
        );
    }


    @Transactional(readOnly = true)
    public boolean ndaConsentExists(UUID id) {
        return consents.existsByUserUserIdAndDocumentType(
                id, ConsentType.NDA);
    }

    @Transactional(readOnly = true)
    public boolean privacyConsentExists(UUID id) {
        return consents.existsByUserUserIdAndDocumentType(
                id, ConsentType.PRIVACY_POLICY);
    }
}
