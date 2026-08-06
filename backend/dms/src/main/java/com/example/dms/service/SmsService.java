package com.example.dms.service;

import org.springframework.stereotype.Service;

@Service
public class SmsService {

    public void sendOtp(String phone, String otp) {
        
        System.out.println("========================================");
        System.out.println("🔐 OTP for " + phone + " → " + otp);
        System.out.println("========================================");
    }
}