
package org.wilsonks.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.domain.VerificationCode;
import org.wilsonks.backend.domain.enums.VerificationChannel;
import org.wilsonks.backend.domain.enums.VerificationPurpose;
import org.wilsonks.backend.repository.CandidatesRepository;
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
    private final CandidatesRepository candidates;
    private final PasswordEncoder enc;

    private final NotificationService.Email email;
    private final NotificationService.Sms sms;
    private final NotificationService.WhatsApp whatsApp;

    private final int emailExpiryMinutes;
    private final int phoneExpiryMinutes;
    private final int maxAttempts;
    private final int resendCooldownSeconds;

    private final SecureRandom random = new SecureRandom();

    public VerificationService(
            CodesRepository codes,
            UsersRepository users,
            CandidatesRepository candidates,
            PasswordEncoder enc,
            NotificationService.Email email,
            NotificationService.Sms sms,
            NotificationService.WhatsApp whatsApp,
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
        this.candidates = candidates;
        this.enc = enc;
        this.email = email;
        this.sms = sms;
        this.whatsApp = whatsApp;
        this.emailExpiryMinutes = emailExpiryMinutes;
        this.phoneExpiryMinutes = phoneExpiryMinutes;
        this.maxAttempts = maxAttempts;
        this.resendCooldownSeconds = resendCooldownSeconds;
    }

    @Transactional
    public void createEmail(User user) {

        if (user.isEmailVerified()) {
            throw new IllegalStateException(
                    "Email address is already verified."
            );
        }

        send(
                user,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION,
                email,
                user.getEmail()
        );
    }

    @Transactional
    public void resendEmail(UUID userId) {

        User user = users.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );

        if (user.isEmailVerified()) {
            throw new IllegalStateException(
                    "Email address is already verified."
            );
        }

        checkResendCooldown(
                userId,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION
        );

        send(
                user,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION,
                email,
                user.getEmail()
        );
    }

    @Transactional
    public void sendOtp(UUID userId) {

        User user = users.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );

        send(
                user,
                VerificationChannel.PHONE,
                VerificationPurpose.PHONE_VERIFICATION,
                sms,
                user.getPhone()
        );
    }

    @Transactional
    public void sendWhatsAppOtp(UUID userId) {

        Candidate candidate = candidates.findByUserUserId(userId);

        if (candidate == null) {
            throw new IllegalArgumentException(
                    "Candidate profile not found."
            );
        }

        String whatsappPhone = candidate.getWhatsappPhone();

        validateE164(whatsappPhone);

        if (Boolean.TRUE.equals(candidate.getWhatsappVerified())) {
            throw new IllegalStateException(
                    "WhatsApp number is already verified."
            );
        }

        checkResendCooldown(
                userId,
                VerificationChannel.WHATSAPP,
                VerificationPurpose.WHATSAPP_VERIFICATION
        );

        send(
                candidate.getUser(),
                VerificationChannel.WHATSAPP,
                VerificationPurpose.WHATSAPP_VERIFICATION,
                whatsApp,
                whatsappPhone
        );
    }

    private void send(
            User user,
            VerificationChannel channel,
            VerificationPurpose purpose,
            Object provider,
            String destination
    ) {

        if (destination == null || destination.isBlank()) {
            throw new IllegalArgumentException(
                    "Verification destination is missing."
            );
        }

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
        verificationCode.setDestination(destination);
        verificationCode.setCodeHash(enc.encode(code));
        verificationCode.setExpiresAt(
                Instant.now().plusSeconds(expiryMinutes * 60L)
        );

        codes.save(verificationCode);

        if (provider instanceof NotificationService.Email emailProvider) {

            emailProvider.send(destination, code);

        } else if (provider instanceof NotificationService.Sms smsProvider) {

            smsProvider.send(destination, code);

        } else if (provider instanceof NotificationService.WhatsApp whatsappProvider) {

            whatsappProvider.send(destination, code);

        } else {
            throw new IllegalArgumentException(
                    "Unsupported verification notification provider."
            );
        }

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
                        new IllegalArgumentException(
                                "Verification code not found."
                        )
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

        if (channel == VerificationChannel.WHATSAPP) {

            Candidate candidate = candidates.findByUserUserId(userId);

            if (candidate == null) {
                throw new IllegalArgumentException(
                        "Candidate profile not found."
                );
            }

            if (!verificationCode.getDestination().equals(
                    candidate.getWhatsappPhone()
            )) {
                throw new IllegalArgumentException(
                        "WhatsApp number has changed. Request a new code."
                );
            }
        }

        verificationCode.increment();

        if (!enc.matches(rawCode, verificationCode.getCodeHash())) {
            throw new IllegalArgumentException(
                    "Invalid verification code."
            );
        }

        verificationCode.consume();

        if (channel == VerificationChannel.EMAIL) {

            User user = users.findById(userId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("User not found.")
                    );

            user.setEmailVerified(true);

        } else if (channel == VerificationChannel.PHONE) {

            User user = users.findById(userId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("User not found.")
                    );

            user.setPhoneVerified(true);

        } else if (channel == VerificationChannel.WHATSAPP) {

            Candidate candidate = candidates.findByUserUserId(userId);

            candidate.setWhatsappVerified(true);
        }
    }

    private void checkResendCooldown(
            UUID userId,
            VerificationChannel channel,
            VerificationPurpose purpose
    ) {

        codes.findFirstByUserUserIdAndChannelAndPurposeAndConsumedAtIsNullOrderByCreatedAtDesc(
                userId,
                channel,
                purpose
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
    }

    private void validateE164(String number) {

        if (number == null
                || !number.matches("^\\+[1-9]\\d{7,14}$")) {

            throw new IllegalArgumentException(
                    "WhatsApp number must be in E.164 format, "
                            + "for example +919876543210."
            );
        }
    }
}
