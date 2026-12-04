package org.wilsonks.backend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PasswordResetEmailService {
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public void sendPasswordResetEmail(String recipient, String resetUrl) {
        SimpleMailMessage message = new SimpleMailMessage();
        if (fromAddress != null && !fromAddress.isBlank()) {
            message.setFrom(fromAddress);
        }
        message.setTo(recipient);
        message.setSubject("Reset your Springboard Talent password");
        message.setText("We received a request to reset your Springboard Talent password.\n\n"
                + "Use the link below within 30 minutes to choose a new password. "
                + "This link can be used only once.\n\n"
                + resetUrl + "\n\n"
                + "If you did not request this change, you can ignore this email.");
        mailSender.send(message);
    }
}
