package com.example.dms.dto;

import lombok.Data;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDateTime;

@Data
public class BookingRequestDTO {
    private String source;
    private String destination;
    private int seats;

    // ✅ FIX — tell Jackson to parse the datetime as local time, not UTC
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm")
    private LocalDateTime requestedDateTime;

    private double distance;
    private String contactPhone;
}