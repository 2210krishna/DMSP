package com.example.dms.controller;

import com.example.dms.entity.Trip;
import com.example.dms.entity.BookingRequest;
import com.example.dms.service.TripService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/trips")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TripController {

    private final TripService tripService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/accept/{bookingId}")
    public Trip acceptBooking(@PathVariable Long bookingId) {
        return tripService.acceptBooking(bookingId);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/reject/{bookingId}")
    public BookingRequest rejectBooking(@PathVariable Long bookingId,
                                        @RequestParam String message) {
        return tripService.rejectBooking(bookingId, message);
    }

    @PreAuthorize("hasRole('DRIVER')")
    @PutMapping("/{id}/start")
    public Trip startTrip(@PathVariable Long id) {
        return tripService.startTrip(id);
    }

    @PreAuthorize("hasRole('DRIVER')")
    @PutMapping("/{id}/complete")
    public Trip completeTrip(@PathVariable Long id) {
        return tripService.completeTrip(id);
    }

    @GetMapping("/{id}/live-location")
    @PreAuthorize("hasAnyRole('USER', 'DRIVER', 'ADMIN')")
    public ResponseEntity<?> getLiveLocation(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.getLiveDriverLocation(id));
    }

    // ✅ FIX — use tripService.getTripStatus() not tripRepository directly
    @GetMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('USER', 'DRIVER', 'ADMIN')")
    public ResponseEntity<?> getTripStatus(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.getTripStatus(id));
    }
}