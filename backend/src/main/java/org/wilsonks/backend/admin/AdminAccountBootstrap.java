package org.wilsonks.backend.admin;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import org.wilsonks.backend.domain.User;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.Role;
import org.wilsonks.backend.repository.UsersRepository;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminAccountBootstrap implements ApplicationRunner {

    private final UsersRepository usersRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${springboard.admin.bootstrap.enabled:false}")
    private boolean enabled;

    @Value("${springboard.admin.bootstrap.full-name:}")
    private String fullName;

    @Value("${springboard.admin.bootstrap.email:}")
    private String email;

    @Value("${springboard.admin.bootstrap.phone:}")
    private String phone;

    @Value("${springboard.admin.bootstrap.location:}")
    private String location;

    @Value("${springboard.admin.bootstrap.password:}")
    private String password;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        if (!enabled) {
            log.info("Admin account bootstrap is disabled.");
            return;
        }

        validateConfiguration();

        String normalizedEmail = email.trim();

        var existingUser = usersRepo.findByEmailIgnoreCase(normalizedEmail);

        if (existingUser.isPresent()) {
            if (existingUser.get().getRole() == Role.ADMIN) {
                log.info("Admin account already exists. Bootstrap skipped.");
                return;
            }

            throw new IllegalStateException(
                    "The configured Admin email belongs to a non-Admin user."
            );
        }

        String normalizedPhone = phone.trim();

        if (usersRepo.existsByPhone(normalizedPhone)) {
            throw new IllegalStateException(
                    "The configured Admin phone number is already registered."
            );
        }

        User admin = new User();

        admin.setFullName(fullName.trim());
        admin.setEmail(normalizedEmail);
        admin.setPhone(normalizedPhone);
        admin.setLocation(location.trim());
        admin.setEmploymentSituation(
                EmploymentSituation.CURRENTLY_EMPLOYED
        );
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setEmailVerified(true);
        admin.setPhoneVerified(false);
        admin.setRole(Role.ADMIN);

        usersRepo.save(admin);

        log.info("Initial Admin account created successfully.");
    }

    private void validateConfiguration() {

        if (!StringUtils.hasText(fullName)
                || !StringUtils.hasText(email)
                || !StringUtils.hasText(phone)
                || !StringUtils.hasText(location)
                || !StringUtils.hasText(password)) {

            throw new IllegalStateException(
                    "Admin bootstrap is enabled, but one or more required "
                            + "Admin configuration values are missing."
            );
        }

        if (password.length() < 12) {
            throw new IllegalStateException(
                    "Admin bootstrap password must contain at least 12 characters."
            );
        }
    }
}
