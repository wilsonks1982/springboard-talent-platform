
package org.wilsonks.backend.admin.audit;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.repository.UsersRepository;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminAuditLogService {

    private final AdminAuditLogRepository repository;
    private final UsersRepository usersRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordTalentSearch(String note) {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()) {
            throw new IllegalStateException(
                    "Authenticated administrator identity is unavailable; search was not logged."
            );
        }

        Object principal = authentication.getPrincipal();

        if (!(principal instanceof UUID userId)) {
            throw new IllegalStateException(
                    "Authenticated administrator UUID is unavailable; search was not logged."
            );
        }

        User admin = usersRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException(
                        "Administrator account was not found; search was not logged."
                ));

        String adminEmail = admin.getEmail();

        if (adminEmail == null || adminEmail.isBlank()) {
            throw new IllegalStateException(
                    "Administrator email is unavailable; search was not logged."
            );
        }

        AdminAuditLog log = new AdminAuditLog();
        log.setAdminEmail(adminEmail);
        log.setAction("SEARCHED_TALENT");
        log.setEntityType("TALENT_SEARCH");
        log.setEntityId("SEARCH");
        log.setNote(note);

        repository.save(log);
    }
}
