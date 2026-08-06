package com.example.dms.service;
import java.time.LocalDateTime;
import java.util.Random;
import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.dms.entity.Driver;
import com.example.dms.entity.Role;
import com.example.dms.entity.User;
import com.example.dms.repository.DriverRepository;
import com.example.dms.repository.UserRepository;
import com.example.dms.security.JwtUtil;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final SmsService smsService;
    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;  
      private final JwtUtil jwtUtil;


      @PostConstruct
public void createDefaultAdmin() {

    String adminPhone = "9092220709";

    if (userRepository.findByPhoneNumber(adminPhone).isEmpty()) {

        User admin = User.builder()
                .name("System Admin")
                .phoneNumber(adminPhone)
                .role(Role.ADMIN)
                .active(true)
                .build();

        userRepository.save(admin);

        System.out.println("✅ Default Admin Created: 9092220709");
    }
}
    // USER REGISTER
    public String registerUser(String name, String email, String password) {

        if (email == null || email.isBlank())
            throw new RuntimeException("Email is required for USER");
    
        if (userRepository.findByEmail(email).isPresent())
            throw new RuntimeException("Email already exists");
    
        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .role(Role.USER)
                .active(true)
                .build();
    
        userRepository.save(user);
        return "User registered successfully";
    }

    // USER LOGIN
    public String loginUser(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword()))
            throw new RuntimeException("Invalid credentials");

        return jwtUtil.generateToken(email, user.getRole());
    }

    // DRIVER OTP LOGIN
    
    public String requestOtp(String phone, String expectedRole) {

        User user = userRepository.findByPhoneNumber(phone)
                .orElseThrow(() -> new RuntimeException("User not found"));
    
        if (user.getRole() == Role.USER)
            throw new RuntimeException("Users must login with email and password");
    
        // ✅ FIX — reject if role doesn't match selected card
        if (expectedRole != null && !expectedRole.isBlank()) {
            Role expected = Role.valueOf(expectedRole.toUpperCase());
            if (user.getRole() != expected) {
                throw new RuntimeException("Role mismatch: this number is registered as " + user.getRole());
            }
        }
    
        String otp = String.valueOf(new Random().nextInt(900000) + 100000);
        user.setOtp(otp);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);
        // System.out.println("🔐 OTP for " + phone + " → " + otp);
        smsService.sendOtp(phone, otp);
        return "OTP sent successfully";
    }

public String verifyOtp(String phone, String otp) {

    User user = userRepository.findByPhoneNumber(phone)
            .orElseThrow(() -> new RuntimeException("User not found"));

    if (user.getRole() == Role.USER)
        throw new RuntimeException("Users must login with email and password");

    if (!otp.equals(user.getOtp()))
        throw new RuntimeException("Invalid OTP");

    if (user.getOtpExpiry().isBefore(LocalDateTime.now()))
        throw new RuntimeException("OTP expired");

    return jwtUtil.generateToken(phone, user.getRole());
}


        public Driver registerDriver(String phoneNumber,
            String name,
            String licenseNumber,String location) {

        // 1️⃣ Check if already exists in User table
        if (userRepository.findByPhoneNumber(phoneNumber).isPresent()) {
        throw new RuntimeException("Driver already registered as user");
        }

        // 2️⃣ Create USER with DRIVER role
        User user = User.builder()
        .name(name)
        .phoneNumber(phoneNumber)
        .role(Role.DRIVER)
        .active(true)
        .build();

        userRepository.save(user);

        // 3️⃣ Create DRIVER record
        Driver driver = Driver.builder()
        .phoneNumber(phoneNumber)
        .name(name)
        .licenseNumber(licenseNumber)
        .location(location)   // ✅ ADD THIS LINE
        .status("AVAILABLE")
        .build();

        return driverRepository.save(driver);
        }

        public String refreshToken(String refreshToken) {

            if (!jwtUtil.validateToken(refreshToken)) {
                throw new RuntimeException("Invalid or expired refresh token");
            }
        
            String phone = jwtUtil.extractPhone(refreshToken);
            String roleString = jwtUtil.extractRole(refreshToken);
        
            Role role = Role.valueOf(roleString);
        
            return jwtUtil.generateToken(phone, role);
        }

        // Add these two methods to your existing AuthService:

public String forgotPassword(String email) {
    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("No account found with this email"));

    String token = UUID.randomUUID().toString();
    user.setResetToken(token);
    user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(30));
    userRepository.save(user);

    // Send via SMS service or email service — log for now
    System.out.println("🔑 Reset token for " + email + " → " + token);
    // smsService.sendEmail(email, token); // wire up if you have email service

    return "Reset token sent to your email";
}

public String resetPassword(String token, String newPassword) {
    User user = userRepository.findByResetToken(token)
            .orElseThrow(() -> new RuntimeException("Invalid or expired reset token"));

    if (user.getResetTokenExpiry().isBefore(LocalDateTime.now()))
        throw new RuntimeException("Reset token has expired");

    user.setPassword(passwordEncoder.encode(newPassword));
    user.setResetToken(null);
    user.setResetTokenExpiry(null);
    userRepository.save(user);

    return "Password reset successfully";
}
}