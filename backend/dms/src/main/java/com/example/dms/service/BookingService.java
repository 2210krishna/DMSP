package com.example.dms.service;

import com.example.dms.dto.BookingRequestDTO;
import com.example.dms.entity.BookingRequest;
import com.example.dms.entity.Trip;
import com.example.dms.entity.User;
import com.example.dms.repository.BookingRequestRepository;
import com.example.dms.repository.TripRepository;
import com.example.dms.repository.UserRepository;
import com.example.dms.util.DistanceUtil;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BookingService {
    
    private final TripRepository tripRepository;

    private final BookingRequestRepository bookingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public BookingRequest createBooking(BookingRequestDTO dto) {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // ✅ Validate contact phone
        if (dto.getContactPhone() == null || dto.getContactPhone().isBlank()) {
            throw new RuntimeException("Contact phone number is required");
        }
        if (!dto.getContactPhone().matches("^[6-9]\\d{9}$")) {
            throw new RuntimeException("Enter a valid 10-digit Indian mobile number");
        }

        // ✅ Validate requested date/time — must be tomorrow or later
        if (dto.getRequestedDateTime() == null) {
            throw new RuntimeException("Trip date and time are required");
        }
        LocalDateTime tomorrowStart = LocalDate.now().plusDays(1).atStartOfDay();
        if (dto.getRequestedDateTime().isBefore(tomorrowStart)) {
            throw new RuntimeException("Trip must be scheduled for tomorrow or later");
        }

        // ✅ Auto-calculate distance
        double distance = DistanceUtil.calculateDistance(dto.getSource(), dto.getDestination());

        BookingRequest booking = BookingRequest.builder()
                .source(dto.getSource())
                .destination(dto.getDestination())
                .seats(dto.getSeats())
                .requestedDateTime(dto.getRequestedDateTime())
                .distance(distance)
                .contactPhone(dto.getContactPhone())
                .status("PENDING")
                .user(user)
                .build();

        bookingRepository.save(booking);

        notificationService.createNotification(
            "New booking from " + user.getName() + ": "
                + dto.getSource() + " → " + dto.getDestination()
                + " on " + dto.getRequestedDateTime().toLocalDate(),
            "ADMIN",
            null
        );

        return booking;
    }

    public List<BookingRequest> getMyBookings() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingRepository.findByUserId(user.getId());
    }

    public List<BookingRequest> getPendingBookings() {
        return bookingRepository.findByStatus("PENDING");
    }
    public ResponseEntity<?> getTripForBooking(Long bookingId) {
    BookingRequest booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
    // Find the trip linked to this booking
    Trip trip = tripRepository.findByBookingId(bookingId).orElse(null);
    if (trip == null) return ResponseEntity.ok(Map.of("tripId", (Object) null));
    return ResponseEntity.ok(Map.of(
        "tripId", trip.getId(),
        "status", trip.getStatus()
    ));
}
}