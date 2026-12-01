package org.wilsonks.backend.employer.controller;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.employer.dto.EmployerRegistrationRequest;
import org.wilsonks.backend.employer.dto.EmployerRegistrationResponse;
import org.wilsonks.backend.employer.service.EmployerRegistrationService;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/v1/employers")
@AllArgsConstructor
@Slf4j
public class EmployerRegistrationController {

    private final EmployerRegistrationService employerRegistrationService;

    @GetMapping("/version")
    public ResponseEntity<String> getVersion() {
        return ResponseEntity.ok("1.0");
    }

    @PostMapping("/register")
    public ResponseEntity<EmployerRegistrationResponse> register(
            @Valid @RequestBody EmployerRegistrationRequest request,
            HttpServletRequest servletRequest
    ) {

        log.info("Employer registration requested");

        String clientIp = clientIp(servletRequest);

        EmployerRegistrationResponse response =
                employerRegistrationService.register(
                        request,
                        clientIp
                );

        log.info(
                "Employer registered successfully. userId={}",
                response.userId()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    private String clientIp(HttpServletRequest request) {

        String forwardedFor =
                request.getHeader("X-Forwarded-For");

        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }

        return request.getRemoteAddr();
    }
}