package org.wilsonks.backend.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;
import org.wilsonks.backend.security.JwtFilter;
import org.springframework.security.authorization.AuthorizationDecision;

@Configuration
@EnableWebSecurity
@Slf4j
@RequiredArgsConstructor
public class SecurityConfig {

    private final CorsConfigurationSource corsConfigurationSource;
    private final JwtFilter jwtFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        log.info("Configuring Security Filter Chain");

        http
                // Enable CORS FIRST
                .cors(cors -> cors.configurationSource(corsConfigurationSource))

                // Then disable CSRF
                .csrf(csrf -> csrf.disable())

                // Set session policy to stateless
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // Exception handling - FIX THIS
                .exceptionHandling(exceptions ->
                        exceptions.authenticationEntryPoint((request, response, authException) -> {
                            log.warn("Authentication failed for {}: {}", request.getRequestURI(), authException.getMessage());
                            response.sendError(401, "Unauthorized");
                        })
                )
                // Authorization
                .authorizeHttpRequests(auth -> auth

                        // Allow OPTIONS requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Static resources
                        .requestMatchers(
                                "/favicon.ico",
                                "/robots.txt",
                                "/*.js",
                                "/*.css",
                                "/*.map"
                        ).permitAll()

                        // Talent Search is restricted to Springboard administrators.
                        .requestMatchers("/api/v1/admin/talent-search/**").hasRole("ADMIN")

                        // Employer Directory — ADMIN only
                        .requestMatchers("/api/v1/admin/employers/**")
                        .hasRole("ADMIN")

                        // Admin candidate management — ADMIN only
                        .requestMatchers("/api/v1/admin/candidates/**")
                        .hasRole("ADMIN")

                        // Employment verification review — ADMIN only
                        .requestMatchers("/api/v1/admin/employment-verifications/**")
                        .hasRole("ADMIN")

                        // Agreement administration - ADMIN only
                        .requestMatchers("/api/v1/consents/admin/**")
                        .hasRole("ADMIN")

                        // Agreement history - ADMIN only
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/consents/agreements/*/history"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                "/api/v1/candidates/me/employment-verification/**"
                        ).hasRole("CANDIDATE")

                        // Current published agreements - public
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/consents/agreements/*"
                        ).permitAll()

                        // Existing public endpoints
                        .requestMatchers(
                                "/h2-console/**",
                                "/api/v1/auth/register",
                                "/api/v1/auth/login",
                                "/api/v1/auth/password/forgot",
                                "/api/v1/auth/password/reset",
                                "/api/v1/auth/status",
                                "/api/v1/auth/version",
                                "/api/v1/consents/current",
                                "/api/v1/consents/version",
                                "/api/v1/employers/register",
                                "/api/v1/employers/login",
                                "/api/v1/employers/status",
                                "/api/v1/employers/version",
                                "/api/v1/taxonomy/**",
                                "/actuator/health"
                        ).permitAll()

                        .requestMatchers(
                                "/api/v1/auth/email/verify",
                                "/api/v1/auth/email/resend"
                        ).hasRole("PENDING_VERIFICATION")

                        .anyRequest().access((authentication, context) -> {
                            var authn = authentication.get();

                            boolean authenticated = authn != null && authn.isAuthenticated();

                            boolean isPendingVerification = authenticated
                                    && authn.getAuthorities().stream()
                                    .anyMatch(authority ->
                                            "ROLE_PENDING_VERIFICATION".equals(
                                                    authority.getAuthority()
                                            )
                                    );

                            return new AuthorizationDecision(
                                    authenticated && !isPendingVerification
                            );
                        })
                )

                // Disable form login
                .formLogin(form -> form.disable())

                // Allow H2 console frames
                .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))

                // Add JWT filter BEFORE security filters
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        log.info("✓ Security Filter Chain configured successfully");
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}