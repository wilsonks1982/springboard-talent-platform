package org.wilsonks.backend.service;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class MetaWhatsAppCloudApi implements NotificationService.WhatsApp {

    private final RestClient restClient;
    private final String graphApiVersion;
    private final String phoneNumberId;
    private final String accessToken;
    private final String templateName;
    private final String templateLanguage;

    public MetaWhatsAppCloudApi(
            RestClient.Builder restClientBuilder,
            @Value("${app.whatsapp.graph-api-version:v27.0}")
            String graphApiVersion,
            @Value("${app.whatsapp.phone-number-id:}")
            String phoneNumberId,
            @Value("${app.whatsapp.access-token:}")
            String accessToken,
            @Value("${app.whatsapp.template-name:}")
            String templateName,
            @Value("${app.whatsapp.template-language:en_US}")
            String templateLanguage
    ) {
        this.restClient = restClientBuilder
                .baseUrl("https://graph.facebook.com")
                .build();

        this.graphApiVersion = graphApiVersion;
        this.phoneNumberId = phoneNumberId;
        this.accessToken = accessToken;
        this.templateName = templateName;
        this.templateLanguage = templateLanguage;
    }

    @Override
    public void send(String to, String code) {

        validateConfiguration();
        validateE164(to);

        // Keep E.164 in Springboard; Meta's Cloud API recipient
        // field is sent without the leading '+'.
        String recipient = to.substring(1);

        Map<String, Object> bodyParameter = Map.of(
                "type", "body",
                "parameters", List.of(
                        Map.of(
                                "type", "text",
                                "text", code
                        )
                )
        );

        Map<String, Object> buttonParameter = Map.of(
                "type", "button",
                "sub_type", "url",
                "index", "0",
                "parameters", List.of(
                        Map.of(
                                "type", "text",
                                "text", code
                        )
                )
        );

        Map<String, Object> template = Map.of(
                "name", templateName,
                "language", Map.of("code", templateLanguage),
                "components", List.of(bodyParameter, buttonParameter)
        );

        Map<String, Object> request = Map.of(
                "messaging_product", "whatsapp",
                "recipient_type", "individual",
                "to", recipient,
                "type", "template",
                "template", template
        );

        restClient.post()
                .uri("/{version}/{phoneNumberId}/messages",
                        graphApiVersion,
                        phoneNumberId)
                .contentType(MediaType.APPLICATION_JSON)
                .headers(headers ->
                        headers.setBearerAuth(accessToken))
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }

    private void validateConfiguration() {

        if (!StringUtils.hasText(phoneNumberId)
                || !StringUtils.hasText(accessToken)
                || !StringUtils.hasText(templateName)) {
            throw new IllegalStateException(
                    "WhatsApp Cloud API configuration is incomplete."
            );
        }
    }

    private void validateE164(String number) {

        if (!StringUtils.hasText(number)
                || !number.matches("^\\+[1-9]\\d{7,14}$")) {
            throw new IllegalArgumentException(
                    "WhatsApp number must be in E.164 format, "
                            + "for example +919876543210."
            );
        }
    }
}
