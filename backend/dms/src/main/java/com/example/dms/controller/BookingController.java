package com.example.dms.controller;

import com.example.dms.dto.BookingRequestDTO;
import com.example.dms.entity.BookingRequest;
import com.example.dms.service.BookingService;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BookingController {

    private final BookingService bookingService;

    // USER create booking
    @PreAuthorize("hasRole('USER')")
    @PostMapping
    public BookingRequest createBooking(@RequestBody BookingRequestDTO request) {
        return bookingService.createBooking(request);
    }

    // USER view my bookings
    @PreAuthorize("hasRole('USER')")
    @GetMapping("/my")
    public List<BookingRequest> getMyBookings() {
        return bookingService.getMyBookings();
    }

    // ADMIN view pending bookings
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/pending")
    public List<BookingRequest> getPendingBookings() {
        return bookingService.getPendingBookings();
    }
    // ✅ User gets trip ID for their accepted booking to track
@PreAuthorize("hasRole('USER')")
@GetMapping("/{bookingId}/trip")
public ResponseEntity<?> getTripForBooking(@PathVariable Long bookingId) {
    return bookingService.getTripForBooking(bookingId);
}
}