package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.PasswordResetToken;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.dto.requests.ForgotPasswordRequest;
import org.wilsonks.backend.dto.requests.ResetPasswordRequest;
import org.wilsonks.backend.repository.PasswordResetTokenRepository;
import org.wilsonks.backend.repository.UsersRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetService {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Set<String> COMMON_PASSWORDS = Set.of(
            "password", "password1", "password123", "12345678", "123456789",
            "qwerty123", "qwerty1234", "abc12345", "welcome123", "admin123",
            "letmein123", "iloveyou", "passw0rd", "welcome1", "changeme1"
    );

    private final UsersRepository usersRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetEmailService emailService;

    @Value("${app.password-reset.frontend-base-url:http://localhost:3000}")
    private String frontendBaseUrl;

    @Value("${app.password-reset.expiry-minutes:30}")
    private long expiryMinutes;

    @Transactional
    public void requestPasswordReset(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        User user = usersRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null) {
            // Same response for unknown and known email addresses.
            return;
        }

        OffsetDateTime now = OffsetDateTime.now();
        tokenRepository.findAllByUser_UserIdAndUsedAtIsNull(user.getUserId())
                .forEach(existing -> existing.setUsedAt(now));

        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setTokenHash(sha256(rawToken));
        resetToken.setExpiresAt(now.plusMinutes(expiryMinutes));
        tokenRepository.save(resetToken);

        String baseUrl = frontendBaseUrl.replaceAll("/+$", "");
        String resetUrl = baseUrl + "/reset-password?token=" + rawToken;
        try {
            emailService.sendPasswordResetEmail(user.getEmail(), resetUrl);
        } catch (RuntimeException ex) {
            // Do not disclose account existence or mail transport details to the caller.
            log.error("Unable to send password reset email for user {}", user.getUserId(), ex);
        }
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("Passwords do not match.");
        }
        validatePassword(request.password());

        String tokenHash = sha256(request.token());
        PasswordResetToken resetToken = tokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new IllegalArgumentException("This password reset link is invalid or has expired."));

        OffsetDateTime now = OffsetDateTime.now();
        if (resetToken.getUsedAt() != null || !resetToken.getExpiresAt().isAfter(now)) {
            throw new IllegalArgumentException("This password reset link is invalid or has expired.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        usersRepository.save(user);

        resetToken.setUsedAt(now);
        tokenRepository.save(resetToken);

        // Invalidate any other outstanding reset links for this account.
        tokenRepository.findAllByUser_UserIdAndUsedAtIsNull(user.getUserId())
                .forEach(other -> other.setUsedAt(now));
    }

    private void validatePassword(String password) {
        if (password.length() < 8 || password.length() > 100) {
            throw new IllegalArgumentException("Password must be between 8 and 100 characters.");
        }
        if (!password.matches(".*[A-Za-z].*")) {
            throw new IllegalArgumentException("Password must contain at least one letter.");
        }
        if (!password.matches(".*\\d.*")) {
            throw new IllegalArgumentException("Password must contain at least one number.");
        }
        if (COMMON_PASSWORDS.contains(password.toLowerCase(Locale.ROOT))) {
            throw new IllegalArgumentException("Please choose a less common password.");
        }
    }

    private String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to process password reset token.", ex);
        }
    }
}
