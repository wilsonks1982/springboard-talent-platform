package org.wilsonks.backend.dto;

import jakarta.validation.constraints.*;
import org.wilsonks.backend.domain.enums.EmploymentSituation;
import org.wilsonks.backend.domain.enums.NonEmploymentReason;

import java.time.LocalDate;

public record RegisterRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        @NotBlank @Pattern(regexp="^\\+?[0-9]{7,15}$") String phone,
        @Pattern(
                regexp = "^$|^\\+?[0-9]{7,15}$",
                message = "Please enter a valid WhatsApp number."
        )
        String whatsappPhone,
        Boolean whatsappSameAsPhone,
        @NotBlank String city,
        @NotBlank @Size(min=8,max=100) @Pattern(regexp="^(?=.*[A-Za-z])(?=.*\\d).+$", message="Password must contain at least one letter and one number.") String password,
        @NotBlank String confirmPassword,
        @NotNull EmploymentSituation employmentSituation,
        NonEmploymentReason nonEmploymentReason,
        LocalDate lastWorkingDate,
        LocalDate readyFromDate,
        LocalDate plannedSabbaticalStartDate,
        Boolean servingNotice,
        LocalDate servingNoticeLastWorkingDate
){}
