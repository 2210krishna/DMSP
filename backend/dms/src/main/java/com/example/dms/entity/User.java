package com.example.dms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true)
private String email;

   // 🔥 NEW

   @JsonIgnore
private String password; // 🔥 NEW (BCrypt)

    @Column(unique = true)
    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    private Role role; // ADMIN, DRIVER, USER

    private boolean active = true;

    // OTP
    private String otp;
    private LocalDateTime otpExpiry;

    // Password reset
    private String resetToken;
    private LocalDateTime resetTokenExpiry;
}