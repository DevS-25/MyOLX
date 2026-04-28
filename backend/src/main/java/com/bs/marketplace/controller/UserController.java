package com.bs.marketplace.controller;

import com.bs.marketplace.dto.AadhaarRequest;
import com.bs.marketplace.dto.AuthResponse;
import com.bs.marketplace.model.Order;
import com.bs.marketplace.model.Product;
import com.bs.marketplace.model.User;
import com.bs.marketplace.service.AadhaarService;
import com.bs.marketplace.service.ProductService;
import com.bs.marketplace.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService    userService;
    private final AadhaarService aadhaarService;
    private final ProductService productService;

    // ------------------------------------------------------------------
    //  Profile
    // ------------------------------------------------------------------

    @GetMapping("/me")
    public ResponseEntity<AuthResponse.UserDto> me(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userService.getProfile(user.getId()));
    }

    // ------------------------------------------------------------------
    //  Aadhaar verification flow
    // ------------------------------------------------------------------

    /**
     * Step 1 — Send OTP to the mobile number registered with the Aadhaar.
     * POST /api/users/me/aadhaar/send-otp   { "aadhaarNumber": "..." }
     */
    @PostMapping("/me/aadhaar/send-otp")
    public ResponseEntity<Map<String, String>> sendOtp(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody AadhaarRequest req) {

        String maskedRef = aadhaarService.sendOtp(req.getAadhaarNumber());
        return ResponseEntity.ok(Map.of(
                "message", "OTP sent to mobile linked with " + maskedRef,
                "maskedAadhaar", maskedRef
        ));
    }

    /**
     * Step 2 — Verify OTP and unlock seller role.
     * POST /api/users/me/aadhaar/verify-otp   { "aadhaarNumber": "...", "otp": "123456" }
     */
    @PostMapping("/me/aadhaar/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody AadhaarRequest req) {

        boolean success = aadhaarService.verifyOtp(user.getId(), req.getAadhaarNumber(), req.getOtp());

        if (!success) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Invalid or expired OTP"));
        }

        return ResponseEntity.ok(Map.of("success", true,
                "message", "Aadhaar verified! You can now list items for sale."));
    }

    // ------------------------------------------------------------------
    //  My activity
    // ------------------------------------------------------------------

    @GetMapping("/me/listings")
    public ResponseEntity<List<Product>> myListings(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(productService.getMyListings(user.getId()));
    }

    @GetMapping("/me/orders/buying")
    public ResponseEntity<List<Order>> myBuyingOrders(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(productService.getMyBuyingOrders(user.getId()));
    }

    @GetMapping("/me/orders/selling")
    public ResponseEntity<List<Order>> mySellingOrders(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(productService.getMySellingOrders(user.getId()));
    }

    // ------------------------------------------------------------------
    //  Order status update (buyer or seller)
    // ------------------------------------------------------------------

    @PatchMapping("/me/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(
            @AuthenticationPrincipal User user,
            @PathVariable Long orderId,
            @RequestBody Map<String, String> body) {

        Order.OrderStatus status = Order.OrderStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(productService.updateOrderStatus(orderId, user.getId(), status));
    }
}
