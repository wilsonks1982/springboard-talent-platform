
package org.wilsonks.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class SmtpEmailService implements NotificationService.Email {

    private static final String SUBJECT =
            "Your Springboard verification code";

    private final JavaMailSender mailSender;
    private final String senderAddress;

    public SmtpEmailService(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String senderAddress
    ) {
        this.mailSender = mailSender;
        this.senderAddress = senderAddress;
    }

    @Override
    public void send(String to, String code) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderAddress);
        message.setTo(to);
        message.setSubject(SUBJECT);

        message.setText(
                "Your code is " + code + ". "
                        + "It expires in 20 minutes. "
                        + "If you didn't try to create a Springboard account, "
                        + "you can ignore this email.\n\n"
                        + "Warm regards,\n"
                        + "Springboard Talent Partners"
        );

        try {
            mailSender.send(message);

            log.info(
                    "Verification email successfully sent to {}",
                    to
            );

        } catch (MailException exception) {

            log.error(
                    "Failed to send verification email to {}",
                    to,
                    exception
            );

            throw exception;
        }
    }
}
