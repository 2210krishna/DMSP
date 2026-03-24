package com.example.dms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String message;

    @Column(name = "is_read")
    private boolean read;

    private LocalDateTime createdAt;

    // Target role: "ADMIN", "USER", "DRIVER", or "ALL"
    private String targetRole;

    // Optional: target a specific user
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = true)
    private User user;

   
}