package com.bs.marketplace.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class AadhaarRequest {

    /** 12-digit Aadhaar number */
    @NotBlank
    @Pattern(regexp = "^[2-9][0-9]{11}$", message = "Invalid Aadhaar number format")
    private String aadhaarNumber;

    /** 6-digit OTP (only required for /verify endpoint) */
    @Pattern(regexp = "^[0-9]{6}$", message = "OTP must be 6 digits")
    private String otp;
}
