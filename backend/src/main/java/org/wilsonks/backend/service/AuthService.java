package org.wilsonks.backend.service;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.wilsonks.backend.domain.Candidate;
import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.NonEmploymentReason;
import org.wilsonks.backend.dto.*;
import org.wilsonks.backend.repository.CandidatesRepository;
import org.wilsonks.backend.repository.UsersRepository;
import org.wilsonks.backend.security.JwtService;

import java.util.Locale;
import java.util.UUID;

@Slf4j
@Service
@AllArgsConstructor
public class AuthService {

    private final UsersRepository usersRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final VerificationService verification;
    private final CandidatesRepository candidatesRepo;
    private final LoginAttemptService loginAttemptService;

    @Transactional
    public RegisterResponse register(RegisterRequest registerRequest){

        // 1. Validate input
        // 2. Check duplicate email/phone
        String email=registerRequest.email().trim().toLowerCase(Locale.ROOT);
        String phone=normalize(registerRequest.phone());

        boolean whatsappSameAsPhone =
                Boolean.TRUE.equals(registerRequest.whatsappSameAsPhone());

        String whatsappPhone = null;

        if (whatsappSameAsPhone) {
            whatsappPhone = phone;
        } else if (registerRequest.whatsappPhone() != null
                && !registerRequest.whatsappPhone().isBlank()) {

            whatsappPhone = normalize(registerRequest.whatsappPhone());

            if (!whatsappPhone.matches("^\\+?[0-9]{7,15}$")) {
                throw new IllegalArgumentException(
                        "Please enter a valid WhatsApp number."
                );
            }
        }

        log.info("Registering user with email: {} and phone: {}", email, phone);

        if(!registerRequest.password().equals(registerRequest.confirmPassword())) {
            log.warn("Password and confirm password do not match for email: {}", email);
            throw new IllegalArgumentException("Passwords do not match.");
        }
        validatePasswordPolicy(registerRequest.password());
        if(usersRepo.existsByEmailIgnoreCase(email)) {
            log.warn("An account with this email already exists: {}", email);
            throw new IllegalArgumentException("An account with this email already exists.");
        }
        if(usersRepo.existsByPhone(phone)) {
            log.warn("An account with this phone number already exists: {}", phone);
            throw new IllegalArgumentException("An account with this phone number already exists.");
        }

        // Validate the conditional employment answers before creating either entity.
        validateEmploymentDetails(registerRequest);

        // 3. Create User
        User user=new User();
        user.setFullName(registerRequest.fullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setLocation(registerRequest.city().trim());
        user.setEmploymentSituation(registerRequest.employmentSituation());
        user.setPasswordHash(encoder.encode(registerRequest.password()));
        user.setEmailVerified(false);
        user.setPhoneVerified(false);

        user= usersRepo.save(user);

        // 4. Create Candidate
        Candidate candidate=new Candidate();
        candidate.setUserId(user.getUserId()); // Set the user ID for the candidate
        candidate.setUser(user); // Set the user for the candidate

        // Initialize candidate profile from registration data
        candidate.setFullName(user.getFullName());
        candidate.setPhone(user.getPhone());
        candidate.setWhatsappPhone(whatsappPhone);
        candidate.setWhatsappSameAsPhone(whatsappSameAsPhone);
        candidate.setWhatsappVerified(false);
        candidate.setCity(user.getLocation());

        EmploymentSituation situation = registerRequest.employmentSituation();
        candidate.setCurrentlyEmployed(isCurrentlyEmployed(situation));
        candidate.setNonEmploymentReason(registerRequest.nonEmploymentReason());
        candidate.setLastWorkingDate(registerRequest.lastWorkingDate());
        candidate.setReadyFromDate(registerRequest.readyFromDate());
        candidate.setPlannedSabbaticalStartDate(registerRequest.plannedSabbaticalStartDate());

        candidate.setServingNotice(
                Boolean.TRUE.equals(registerRequest.servingNotice())
        );

        candidate.setServingNoticeLastWorkingDate(
                Boolean.TRUE.equals(registerRequest.servingNotice())
                        ? registerRequest.servingNoticeLastWorkingDate()
                        : null
        );

        candidatesRepo.save(candidate);

        log.info("User and candidate registered successfully with ID: {}", user.getUserId());

        // Send the first email verification code immediately after registration.
        verification.createEmail(user);

        // Return a restricted token, not a normal application access token.
        String token = jwt.generatePendingVerification(user.getUserId());

        return RegisterResponse.of(
                user,
                token,
                jwt.pendingExpires(),
                "VERIFICATION_PENDING"
        );

    }

    private void validatePasswordPolicy(String password) {
        if (password == null || password.length() < 8 || password.length() > 100) {
            throw new IllegalArgumentException("Password must be between 8 and 100 characters.");
        }
        if (!password.matches(".*[A-Za-z].*")) {
            throw new IllegalArgumentException("Password must contain at least one letter.");
        }
        if (!password.matches(".*\\d.*")) {
            throw new IllegalArgumentException("Password must contain at least one number.");
        }

        String normalized = password.toLowerCase(Locale.ROOT);
        java.util.Set<String> commonPasswords = java.util.Set.of(
                "password", "password1", "password123", "12345678", "123456789",
                "qwerty123", "qwerty1234", "abc12345", "welcome123", "admin123",
                "letmein123", "iloveyou", "passw0rd", "welcome1", "changeme1"
        );
        if (commonPasswords.contains(normalized)) {
            throw new IllegalArgumentException("Please choose a less common password.");
        }
    }

    private boolean isCurrentlyEmployed(EmploymentSituation situation) {
        return situation == EmploymentSituation.CURRENTLY_EMPLOYED
                || situation == EmploymentSituation.PLANNING_SABBATICAL;
    }

    private void validateEmploymentDetails(RegisterRequest request) {
        EmploymentSituation situation = request.employmentSituation();
        NonEmploymentReason reason = request.nonEmploymentReason();

        switch (situation) {
            case IMPACTED_BY_LAYOFF -> {
                if (Boolean.TRUE.equals(request.servingNotice())
                        || request.servingNoticeLastWorkingDate() != null) {
                    throw new IllegalArgumentException(
                            "Serving notice details are only allowed for currently employed candidates."
                    );
                }
                if (reason != NonEmploymentReason.LAID_OFF
                        && reason != NonEmploymentReason.COMPANY_RESTRUCTURING) {
                    throw new IllegalArgumentException(
                            "Please select whether you were laid off or affected by company restructuring.");
                }
                if (request.lastWorkingDate() == null) {
                    throw new IllegalArgumentException("Please provide your last working date.");
                }
                if (request.readyFromDate() != null || request.plannedSabbaticalStartDate() != null) {
                    throw new IllegalArgumentException("Please provide only the employment details requested for this situation.");
                }
            }
            case ON_SABBATICAL -> {
                if (Boolean.TRUE.equals(request.servingNotice())
                        || request.servingNoticeLastWorkingDate() != null) {
                    throw new IllegalArgumentException(
                            "Serving notice details are only allowed for currently employed candidates."
                    );
                }
                if (reason != NonEmploymentReason.SABBATICAL
                        && reason != NonEmploymentReason.CAREER_BREAK
                        && reason != NonEmploymentReason.PERSONAL_REASONS) {
                    throw new IllegalArgumentException("Please select your sabbatical or career-break reason.");
                }
                if (request.lastWorkingDate() != null || request.plannedSabbaticalStartDate() != null) {
                    throw new IllegalArgumentException("Please provide only the employment details requested for this situation.");
                }
            }
            case PLANNING_SABBATICAL -> {
                if (Boolean.TRUE.equals(request.servingNotice())
                        || request.servingNoticeLastWorkingDate() != null) {
                    throw new IllegalArgumentException(
                            "Serving notice details are only allowed for currently employed candidates."
                    );
                }
                if (reason != null || request.lastWorkingDate() != null || request.readyFromDate() != null) {
                    throw new IllegalArgumentException("Please provide only the planned sabbatical start date for this situation.");
                }
            }
            case CURRENTLY_EMPLOYED -> {
                if (reason != null
                        || request.lastWorkingDate() != null
                        || request.readyFromDate() != null
                        || request.plannedSabbaticalStartDate() != null) {
                    throw new IllegalArgumentException(
                            "Additional employment details are not required for this situation."
                    );
                }

                if (Boolean.TRUE.equals(request.servingNotice())
                        && request.servingNoticeLastWorkingDate() == null) {
                    throw new IllegalArgumentException(
                            "Please provide your expected last working date."
                    );
                }

                if (!Boolean.TRUE.equals(request.servingNotice())
                        && request.servingNoticeLastWorkingDate() != null) {
                    throw new IllegalArgumentException(
                            "Expected last working date can only be provided when serving notice."
                    );
                }
            }
            // Keep support for legacy enum values while existing registrations are migrated naturally.
            case RECENTLY_IMPACTED, CAREER_BREAK, RETURNING_TO_WORKFORCE -> {
                // Legacy clients may still submit these values; no new conditional fields are required.
            }
        }
    }

    public LoginResponse login(LoginRequest loginRequest){
        String email = loginRequest.email().trim().toLowerCase(Locale.ROOT);
        User user = usersRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        java.time.OffsetDateTime now = java.time.OffsetDateTime.now();
        java.time.OffsetDateTime lockedUntil = user.getLockedUntil();
        if (lockedUntil != null && lockedUntil.isAfter(now)) {
            long minutesRemaining = Math.max(1,
                    java.time.Duration.between(now, lockedUntil).toMinutes() + 1);
            throw new BadCredentialsException(
                    "Account temporarily locked. Please try again in "
                            + minutesRemaining + " minute(s)."
            );
        }

        if (!encoder.matches(loginRequest.password(), user.getPasswordHash())) {
            // Separate transaction ensures the failed attempt is committed even
            // though this method returns an authentication exception.
            loginAttemptService.recordFailedAttempt(user.getUserId());

            // The fifth failed attempt starts the 15-minute lock immediately.
            User refreshedUser = usersRepo.findById(user.getUserId()).orElse(user);
            if (refreshedUser.getLockedUntil() != null
                    && refreshedUser.getLockedUntil().isAfter(java.time.OffsetDateTime.now())) {
                throw new BadCredentialsException(
                        "Account locked after 5 unsuccessful attempts. Please try again in 15 minutes."
                );
            }
            throw new BadCredentialsException("Invalid email or password.");
        }

        loginAttemptService.clearFailedAttempts(user.getUserId());

        if ("CANDIDATE".equals(user.getRole().name())
                && !user.isEmailVerified()) {

            return new LoginResponse(
                    jwt.generatePendingVerification(user.getUserId()),
                    "Bearer",
                    jwt.pendingExpires(),
                    UserResponse.of(user)
            );
        }

        return new LoginResponse(
                jwt.generate(user.getUserId(), user.getRole().name()),
                "Bearer",
                jwt.expires(),
                UserResponse.of(user)
        );
    }

    public LoginResponse authenticatedSession(UUID userId) {
        User user = usersRepo.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found.")
                );

        if (!user.isEmailVerified()) {
            throw new IllegalStateException(
                    "Email verification is required."
            );
        }

        return new LoginResponse(
                jwt.generate(user.getUserId(), user.getRole().name()),
                "Bearer",
                jwt.expires(),
                UserResponse.of(user)
        );
    }

    public UserResponse me(UUID id){
        User user = usersRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found."));

        return UserResponse.of(user);

    }

    public User getUserById(UUID id){
        return usersRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found."));
    }

    public static String normalize(String p){
        return p.replaceAll("[()\\s-]","");
    }
}
