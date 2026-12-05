
package org.wilsonks.backend.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

public final class NotificationService {

    private NotificationService() {
    }

    public interface Email {
        void send(String to, String code);
    }

    public interface Sms {
        void send(String to, String code);
    }

    public interface WhatsApp {
        void send(String to, String code);
    }

    @Component
    @Slf4j
    static class ConsoleSms implements Sms {

        @Override
        public void send(String to, String code) {
            // Development SMS provider.
            log.info("[DEV SMS] Verification SMS requested for {}", to);
        }
    }
}
