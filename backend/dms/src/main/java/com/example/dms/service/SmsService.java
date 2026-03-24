package com.example.dms.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SmsService {

    @Value("${fast2sms.api.key}")
    private String apiKey;

    // public void sendOtp(String phone, String otp) {
    //     try {
    //         String message = "Your DMS Pro OTP is: " + otp + ". Valid for 5 minutes. Do not share.";
    
    //         // String url = "https://www.fast2sms.com/dev/bulkV2"
    //         //         + "?authorization=" + apiKey
    //         //         + "&route=q"
    //         //         + "&message=" + message.replace(" ", "%20")
    //         //         + "&flash=0"
    //         //         + "&numbers=" + phone;
    //         String url = "https://www.fast2sms.com/dev/bulkV2"
    //     + "?authorization=" + apiKey
    //     + "&route=otp"
    //     + "&message=" + message.replace(" ", "%20")
    //     + "&flash=0"
    //     + "&numbers=" + phone;
    
    //         HttpRequest request = HttpRequest.newBuilder()
    //                 .uri(URI.create(url))
    //                 .header("cache-control", "no-cache")
    //                 .GET()
    //                 .build();
    
    //         HttpResponse<String> response = HttpClient.newHttpClient()
    //                 .send(request, HttpResponse.BodyHandlers.ofString());
    
    //         System.out.println("📱 SMS Response: " + response.body());
    
    //     } catch (Exception e) {
    //         throw new RuntimeException("Failed to send OTP: " + e.getMessage());
    //     }
    // }
    public void sendOtp(String phone, String otp) {
        try {
    
            String message = "Your DMS Pro OTP is: " + otp + ". Valid for 5 minutes.";
    
            String encodedMessage = java.net.URLEncoder.encode(message, "UTF-8");
    
            String url = "https://www.fast2sms.com/dev/bulkV2"
                    + "?authorization=" + apiKey
                    + "&route=otp"
                    + "&message=" + encodedMessage
                    + "&flash=0"
                    + "&numbers=91" + phone;
    
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("cache-control", "no-cache")
                    .GET()
                    .build();
    
            HttpResponse<String> response = HttpClient.newHttpClient()
                    .send(request, HttpResponse.BodyHandlers.ofString());
    
            System.out.println("📱 SMS Response: " + response.body());
    
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}