package com.bs.marketplace.controller;

import com.bs.marketplace.dto.AuthResponse;
import com.bs.marketplace.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    /**
     * POST /api/auth/google
     * Body: { "idToken": "<Google ID token from the mobile client>" }
     *
     * The backend verifies the token with Google, upserts the user, and returns a JWT.
     */
    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleLogin(@RequestBody Map<String, String> body) {
        String idToken = body.get("idToken");
        if (idToken == null || idToken.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        AuthResponse response = userService.loginWithGoogle(idToken);
        return ResponseEntity.ok(response);
    }
}
