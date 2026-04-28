package com.bs.marketplace.service;

import com.bs.marketplace.model.User;
import com.bs.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Aadhaar OTP verification service.
 *
 * DEMO MODE (aadhaar.demo-mode=true):
 *   OTP is generated locally and logged. Used for development & testing.
 *
 * PRODUCTION MODE:
 *   Replace the sendOtpToUidai() and verifyOtpWithUidai() stubs with calls
 *   to the UIDAI Aadhaar Authentication API (requires a licensed ASA/KUA entity).
 *   See: https://uidai.gov.in/en/about-uidai/legal-framework/api.html
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AadhaarService {

    private final UserRepository userRepository;

    @Value("${aadhaar.demo-mode:true}")
    private boolean demoMode;

    @Value("${aadhaar.otp-expiry-minutes:5}")
    private int otpExpiryMinutes;

    /** In-memory OTP store: aadhaarHash → OTP + expiry (use Redis in production) */
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    // -----------------------------------------------------------------------

    /**
     * Step 1: Generate and dispatch OTP for the given Aadhaar number.
     * Returns a masked reference string for the frontend to display.
     */
    public String sendOtp(String aadhaarNumber) {
        validateFormat(aadhaarNumber);
        String hash = sha256(aadhaarNumber);
        String otp  = generateOtp();

        otpStore.put(hash, new OtpEntry(otp, LocalDateTime.now().plusMinutes(otpExpiryMinutes)));

        if (demoMode) {
            // In demo mode, log the OTP so you can test without UIDAI
            // IMPORTANT: Remove this log before going to production
            log.info("DEMO Aadhaar OTP for {}XXXXXXXX: {}", aadhaarNumber.substring(0, 4), otp);
        } else {
            sendOtpToUidai(aadhaarNumber, otp);
        }

        // Return masked number for UI display: XXXX XXXX 4532
        return "XXXX XXXX " + aadhaarNumber.substring(8);
    }

    /**
     * Step 2: Verify OTP and mark the user as a verified seller.
     */
    @Transactional
    public boolean verifyOtp(Long userId, String aadhaarNumber, String otp) {
        validateFormat(aadhaarNumber);
        String hash = sha256(aadhaarNumber);

        OtpEntry entry = otpStore.get(hash);
        if (entry == null || entry.isExpired()) {
            otpStore.remove(hash);
            return false;
        }
        if (!entry.otp().equals(otp)) {
            return false;
        }

        // OTP valid — clear it (one-time use)
        otpStore.remove(hash);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setSellerVerified(true);
        user.setAadhaarHash(hash);
        userRepository.save(user);
        return true;
    }

    // -----------------------------------------------------------------------

    private void validateFormat(String aadhaarNumber) {
        if (aadhaarNumber == null || !aadhaarNumber.matches("^[2-9][0-9]{11}$")) {
            throw new IllegalArgumentException("Invalid Aadhaar number format");
        }
    }

    private String generateOtp() {
        return String.format("%06d", new Random().nextInt(1_000_000));
    }

    private String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new RuntimeException("Hashing failed", e);
        }
    }

    /**
     * Stub: replace with actual UIDAI API call in production.
     * The UIDAI Authentication API delivers OTP to the mobile number
     * registered with the Aadhaar card — the OTP is NOT returned in the API response.
     */
    private void sendOtpToUidai(String aadhaarNumber, String otp) {
        // TODO: Integrate with UIDAI Aadhaar OTP API
        // Requires: ASA/KUA license, registered AUA, digital signature with licensed certificates
        throw new UnsupportedOperationException(
                "UIDAI API integration not implemented. Set aadhaar.demo-mode=true for development.");
    }

    // -----------------------------------------------------------------------

    private record OtpEntry(String otp, LocalDateTime expiresAt) {
        boolean isExpired() {
            return LocalDateTime.now().isAfter(expiresAt);
        }
    }
}
