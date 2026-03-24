package com.example.dms.controller;

import com.example.dms.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    // ✅ USER REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> request) {
        return ResponseEntity.ok(
                authService.registerUser(
                        request.get("name"),
                        request.get("email"),
                        request.get("password")
                )
        );
    }

    // ✅ USER LOGIN (EMAIL + PASSWORD)
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> request) {
        return ResponseEntity.ok(
                authService.loginUser(
                        request.get("email"),
                        request.get("password")
                )
        );
    }

    // ✅ ADMIN & DRIVER OTP REQUEST
    @PostMapping("/request-otp")
public ResponseEntity<?> requestOtp(
        @RequestParam String phoneNumber,
        @RequestParam(required = false) String role) {
    return ResponseEntity.ok(authService.requestOtp(phoneNumber, role));
}

    // ✅ VERIFY OTP
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestParam String phoneNumber,
                                       @RequestParam String otp) {
        return ResponseEntity.ok(authService.verifyOtp(phoneNumber, otp));
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(@RequestParam String refreshToken) {
        return ResponseEntity.ok(authService.refreshToken(refreshToken));
    }

    // Add these two endpoints to your existing AuthController:

// Forgot password — sends reset token to email
@PostMapping("/forgot-password")
public ResponseEntity<?> forgotPassword(@RequestParam String email) {
    return ResponseEntity.ok(authService.forgotPassword(email));
}

// Reset password — verifies token and sets new password
@PostMapping("/reset-password")
public ResponseEntity<?> resetPassword(@RequestParam String token,
                                        @RequestParam String newPassword) {
    return ResponseEntity.ok(authService.resetPassword(token, newPassword));
}
}