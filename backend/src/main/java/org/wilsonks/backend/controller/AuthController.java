package org.wilsonks.backend.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.wilsonks.backend.domain.enums.VerificationChannel;
import org.wilsonks.backend.domain.enums.VerificationPurpose;
import org.wilsonks.backend.dto.*;
import org.wilsonks.backend.dto.requests.ForgotPasswordRequest;
import org.wilsonks.backend.dto.requests.ResetPasswordRequest;
import org.wilsonks.backend.service.AuthService;
import org.wilsonks.backend.service.RegistrationStatusService;
import org.wilsonks.backend.service.VerificationService;
import org.wilsonks.backend.service.PasswordResetService;

import java.util.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Slf4j
public class AuthController {
    private final AuthService auth;
    private final VerificationService verification;
    private final RegistrationStatusService status;
    private final PasswordResetService passwordResetService;

    @GetMapping("/version")
    public ResponseEntity<String> getVersion() {
        return ResponseEntity.ok("1.0");
    }

    @PostMapping("/register")
    public RegisterResponse register(@Valid @RequestBody RegisterRequest registerRequest){
        log.info("Registering user with email: {}", registerRequest.email());
        return auth.register(registerRequest);
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest loginRequest){
        return auth.login(loginRequest);
    }


    @PostMapping("/password/forgot")
    public Map<String, String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.requestPasswordReset(request);
        return Map.of("message", "If an account exists for that email address, a password reset link has been sent.");
    }

    @PostMapping("/password/reset")
    public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request);
        return Map.of("message", "Your password has been reset successfully. You can now sign in.");
    }

    @GetMapping("/me")
    public UserResponse me(Authentication a){
        return auth.me((UUID)a.getPrincipal());
    }

    @PostMapping("/logout")
    public Map<String,String> logout(){
        return Map.of("message","Logged out successfully");
    }

    @GetMapping("/registration/status")
    public RegistrationStatusResponse status(Authentication a){
        return status.get((UUID)a.getPrincipal());
    }


    @PostMapping("/email/verify")
    public LoginResponse verifyEmail(
            Authentication authentication,
            @Valid @RequestBody Code code
    ) {
        UUID userId = (UUID) authentication.getPrincipal();

        verification.verify(
                userId,
                VerificationChannel.EMAIL,
                VerificationPurpose.EMAIL_VERIFICATION,
                code.code()
        );

        // Verification succeeded. Return a normal authenticated session.
        return auth.authenticatedSession(userId);
    }

    @PostMapping("/email/resend")
    public Map<String,String> resend(Authentication a){
        verification.resendEmail((UUID)a.getPrincipal());

        return Map.of("message","Verification email sent");
    }

    @PostMapping("/phone/send-otp")
    public Map<String,Object> sendOtp(Authentication a){
        verification.sendOtp((UUID)a.getPrincipal());
        return Map.of("message","OTP sent","expiresInSeconds",600);
    }

    @PostMapping("/phone/verify-otp")
    public Map<String,Object> verifyOtp(Authentication a,@Valid @RequestBody Code c){
        verification.verify(
                (UUID)a.getPrincipal(),
                VerificationChannel.PHONE,
                VerificationPurpose.PHONE_VERIFICATION,
                c.code()
        );
        return Map.of("verified",true,"phoneVerified",true);
    }


    @PostMapping("/whatsapp/send-otp")
    public Map<String, Object> sendWhatsAppOtp(Authentication authentication) {

        UUID userId = (UUID) authentication.getPrincipal();

        verification.sendWhatsAppOtp(userId);

        return Map.of(
                "message", "WhatsApp verification code sent",
                "expiresInSeconds", 600
        );
    }

    @PostMapping("/whatsapp/verify-otp")
    public Map<String, Object> verifyWhatsAppOtp(
            Authentication authentication,
            @Valid @RequestBody Code request) {

        UUID userId = (UUID) authentication.getPrincipal();

        verification.verify(
                userId,
                VerificationChannel.WHATSAPP,
                VerificationPurpose.WHATSAPP_VERIFICATION,
                request.code()
        );

        return Map.of(
                "verified", true,
                "whatsappVerified", true
        );
    }

}

