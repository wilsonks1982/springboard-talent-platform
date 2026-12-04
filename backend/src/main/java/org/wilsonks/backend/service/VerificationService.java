
package org.wilsonks.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.domain.VerificationCode;
import org.wilsonks.backend.domain.enums.VerificationChannel;
import org.wilsonks.backend.domain.enums.VerificationPurpose;
import org.wilsonks.backend.repository.CodesRepository;
import org.wilsonks.backend.repository.UsersRepository;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;

@Service
@Slf4j
public class VerificationService {

    private final CodesRepository codes;
    private final UsersRepository users;
    private final PasswordEncoder enc;
    private final NotificationService.Email email;
    private final NotificationService.Sms sms;

    private final int emailExpiryMinutes;
    private final int phoneExpiryMinutes;
    private final int maxAttempts;
    private final int resendCooldownSeconds;

    private final SecureRandom random = new SecureRandom();

    public VerificationService(
            CodesRepository codes,
            UsersRepository users,
            PasswordEncoder enc,
            NotificationService.Email email,
            NotificationService.Sms sms,
            @Value("${app.verification.email-expiry-minutes:20}")
            int emailExpiryMinutes,
            @Value("${app.verification.phone-expiry-minutes:10}")
            int phoneExpiryMinutes,
            @Value("${app.verification.max-attempts:5}")
            int maxAttempts,
            @Value("${app.verification.resend-cooldown-seconds:60}")
            int resendCooldownSeconds
    ) {
        this.codes = codes;
        this.users = users;
        this.enc = enc;
        this.email = email;
        this.sms = sms;
        this.emailExpiryMinutes = emailExpiryMinutes;
        this.phoneExpiryMinutes = phoneExpiryMinutes;
        this.maxAttempts = maxAttempts;
        this.resendCooldownSeconds = resendCooldownSeconds;
    }

    @Transactional
    public void createEmail(User user) {
        if (user.isEmailVerified()) {
            throw new IllegalStateException("Email address is already verified.");
        }

        send(
                user,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION,
                email
        );
    }

    @Transactional
    public void resendEmail(UUID userId) {
        User user = users.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (user.isEmailVerified()) {
            throw new IllegalStateException("Email address is already verified.");
        }

        codes.findFirstByUserUserIdAndChannelAndPurposeAndConsumedAtIsNullOrderByCreatedAtDesc(
                userId,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION
        ).ifPresent(previousCode -> {
            Instant createdAt = previousCode.getCreatedAt();

            if (createdAt != null) {
                long elapsedSeconds = Duration.between(
                        createdAt,
                        Instant.now()
                ).getSeconds();

                if (elapsedSeconds < resendCooldownSeconds) {
                    long remainingSeconds =
                            resendCooldownSeconds - elapsedSeconds;

                    throw new IllegalStateException(
                            "Please wait " + remainingSeconds
                                    + " seconds before requesting another code."
                    );
                }
            }
        });

        send(
                user,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION,
                email
        );
    }

    @Transactional
    public void sendOtp(UUID userId) {
        User user = users.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        send(
                user,
                VerificationChannel.PHONE,
                VerificationPurpose.PHONE_VERIFICATION,
                sms
        );
    }

    private void send(
            User user,
            VerificationChannel channel,
            VerificationPurpose purpose,
            Object provider
    ) {
        // Generate a cryptographically secure six-digit code.
        String code = String.format(
                Locale.ROOT,
                "%06d",
                random.nextInt(1_000_000)
        );

        int expiryMinutes = channel == VerificationChannel.EMAIL
                ? emailExpiryMinutes
                : phoneExpiryMinutes;

        VerificationCode verificationCode = new VerificationCode();
        verificationCode.setUser(user);
        verificationCode.setChannel(channel);
        verificationCode.setPurpose(purpose);
        verificationCode.setCodeHash(enc.encode(code));
        verificationCode.setExpiresAt(
                Instant.now().plusSeconds(expiryMinutes * 60L)
        );

        codes.save(verificationCode);

        if (provider instanceof NotificationService.Email emailProvider) {
            emailProvider.send(user.getEmail(), code);
        } else if (provider instanceof NotificationService.Sms smsProvider) {
            smsProvider.send(user.getPhone(), code);
        } else {
            throw new IllegalArgumentException(
                    "Unsupported verification notification provider."
            );
        }

        // Never log the actual verification code.
        log.info(
                "Sent verification code to user {} via {} for purpose {}",
                user.getUserId(),
                channel,
                purpose
        );
    }

    @Transactional
    public void verify(
            UUID userId,
            VerificationChannel channel,
            VerificationPurpose purpose,
            String rawCode
    ) {
        VerificationCode verificationCode =
                codes.findFirstByUserUserIdAndChannelAndPurposeAndConsumedAtIsNullOrderByCreatedAtDesc(
                        userId,
                        channel,
                        purpose
                ).orElseThrow(() ->
                        new IllegalArgumentException("Verification code not found.")
                );

        if (verificationCode.expired()) {
            throw new IllegalArgumentException(
                    "Verification code has expired."
            );
        }

        if (verificationCode.getAttemptCount() >= maxAttempts) {
            throw new IllegalArgumentException(
                    "Too many verification attempts."
            );
        }

        verificationCode.increment();

        if (!enc.matches(rawCode, verificationCode.getCodeHash())) {
            throw new IllegalArgumentException(
                    "Invalid verification code."
            );
        }

        verificationCode.consume();

        User user = users.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));

        if (channel == VerificationChannel.EMAIL) {
            user.setEmailVerified(true);
        } else {
            user.setPhoneVerified(true);
        }
    }
}
