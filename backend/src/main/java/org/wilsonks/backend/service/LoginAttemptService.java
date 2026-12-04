package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.repository.UsersRepository;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LoginAttemptService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCK_DURATION_MINUTES = 15;

    private final UsersRepository usersRepo;

    /**
     * Records a failed attempt in its own transaction. This is intentionally
     * REQUIRES_NEW so AuthService can return an authentication error without
     * rolling back the failed-attempt counter.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordFailedAttempt(UUID userId) {
        User user = usersRepo.findByIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        OffsetDateTime now = OffsetDateTime.now();
        OffsetDateTime lockedUntil = user.getLockedUntil();

        // Do not extend an active lock by repeatedly submitting passwords.
        if (lockedUntil != null && lockedUntil.isAfter(now)) {
            return;
        }

        // A previous lock has expired. Start a fresh consecutive-attempt window.
        int attempts = user.getFailedLoginAttempts() == null ? 0 : user.getFailedLoginAttempts();
        if (lockedUntil != null && !lockedUntil.isAfter(now)) {
            attempts = 0;
            user.setLockedUntil(null);
        }

        attempts++;
        user.setFailedLoginAttempts(attempts);

        if (attempts >= MAX_FAILED_ATTEMPTS) {
            user.setLockedUntil(now.plusMinutes(LOCK_DURATION_MINUTES));
        }

        usersRepo.save(user);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void clearFailedAttempts(UUID userId) {
        User user = usersRepo.findByIdForUpdate(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        usersRepo.save(user);
    }
}
