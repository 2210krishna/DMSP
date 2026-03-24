package com.example.dms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "trips")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Trip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String source;
    private String destination;

    private LocalDateTime startTime;
    private LocalDateTime endTime;

    private String status; // SCHEDULED, ONGOING, COMPLETED

    @ManyToOne
    private Driver driver;

    @ManyToOne
    private BookingRequest booking;
    @Column(nullable = false, updatable = false)
private LocalDateTime createdAt;

@PrePersist
public void prePersist() {
    this.createdAt = LocalDateTime.now();
}
}