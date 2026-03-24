package com.example.dms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "booking_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String source;
    private String destination;
    private int seats;
    private LocalDateTime requestedDateTime;
    private double distance;

    // ✅ NEW — user contact phone shown to driver and admin
    private String contactPhone;

    private String status;
    private String rejectionMessage;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @PrePersist
    public void setDefaultStatus() {
        if (status == null) status = "PENDING";
    }
}