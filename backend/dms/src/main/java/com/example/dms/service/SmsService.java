package com.example.dms.service;

import org.springframework.stereotype.Service;

@Service
public class SmsService {

    public void sendOtp(String phone, String otp) {
        // ✅ Console only — no SMS API, no SSL errors
        // Read OTP from Spring Boot terminal
        System.out.println("========================================");
        System.out.println("🔐 OTP for " + phone + " → " + otp);
        System.out.println("========================================");
    }
}