package com.example.dms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "drivers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String licenseNumber;

    @Column(unique = true)
    private String phoneNumber;

    private String status; // AVAILABLE, ON_TRIP
    private String location;

    private double totalHoursLastWeek;
    private double totalDistanceLastWeek;

    private LocalDateTime lastTripEndTime;

    private double currentLat;
    private double currentLng;

    @OneToOne
    private User user;
}