package com.example.dms.service;

import com.example.dms.entity.*;
import com.example.dms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TripService {

    private final TripRepository tripRepository;
    private final DriverRepository driverRepository;
    private final BookingRequestRepository bookingRepository;
    private final DriverService driverService;
    private final NotificationService notificationService;

    public Trip acceptBooking(Long bookingId) {

        BookingRequest booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Driver driver = driverService.selectBestDriver(
                booking.getRequestedDateTime(),
                booking.getSource()
        );

        long sameDay = tripRepository.countActiveTripsOnSameDay(
                driver.getId(), booking.getRequestedDateTime());
        if (sameDay > 0) {
            throw new RuntimeException(
                "No available driver for this date — all drivers are already scheduled on " +
                booking.getRequestedDateTime().toLocalDate());
        }

        booking.setStatus("ACCEPTED");
        bookingRepository.save(booking);

        Trip trip = Trip.builder()
                .source(booking.getSource())
                .destination(booking.getDestination())
                .startTime(booking.getRequestedDateTime())
                .status("SCHEDULED")
                .driver(driver)
                .booking(booking)
                .build();

        tripRepository.save(trip);

        // ✅ Notify USER
        notificationService.createNotification(
            "Your booking from " + booking.getSource() + " to " + booking.getDestination()
                + " on " + booking.getRequestedDateTime().toLocalDate() + " has been accepted.",
            null, booking.getUser()
        );

        // ✅ Notify DRIVER — find driver's user account by phone number
        User driverUser = getDriverUser(driver);
        if (driverUser != null) {
            notificationService.createNotification(
                "New trip assigned: " + booking.getSource() + " → " + booking.getDestination()
                    + " on " + booking.getRequestedDateTime().toLocalDate()
                    + " at " + booking.getRequestedDateTime().toLocalTime().withSecond(0).withNano(0)
                    + ". Passenger contact: " + booking.getContactPhone(),
                null, driverUser
            );
        }

        return trip;
    }

    public BookingRequest rejectBooking(Long id, String message) {

        BookingRequest booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus("REJECTED");
        booking.setRejectionMessage(message);
        bookingRepository.save(booking);

        notificationService.createNotification(
            "Your booking from " + booking.getSource() + " to " + booking.getDestination()
                + " was rejected. Reason: " + message,
            null, booking.getUser()
        );

        return booking;
    }

    public Trip startTrip(Long tripId) {

        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        String status = trip.getStatus() == null ? "" : trip.getStatus().trim();
        if (!"SCHEDULED".equalsIgnoreCase(status)) {
            throw new RuntimeException("Trip is not in scheduled state. Current status: " + status);
        }

        if (trip.getStartTime() != null && LocalDateTime.now().isBefore(trip.getStartTime())) {
            throw new RuntimeException(
                "Trip cannot be started before scheduled time: " + trip.getStartTime());
        }

        trip.setStatus("ONGOING");

        Driver driver = trip.getDriver();
        driver.setStatus("ON_TRIP");
        driverRepository.save(driver);
        tripRepository.save(trip);

        // ✅ Notify USER
        if (trip.getBooking() != null && trip.getBooking().getUser() != null) {
            notificationService.createNotification(
                "Your trip from " + trip.getSource() + " to " + trip.getDestination() + " has started. Track your driver live.",
                null, trip.getBooking().getUser()
            );
        }

        // ✅ Notify DRIVER
        User driverUser = getDriverUser(driver);
        if (driverUser != null) {
            notificationService.createNotification(
                "Trip started: " + trip.getSource() + " → " + trip.getDestination() + ". Safe journey!",
                null, driverUser
            );
        }

        return trip;
    }

    public Trip completeTrip(Long tripId) {

        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));

        trip.setStatus("COMPLETED");
        trip.setEndTime(LocalDateTime.now());

        Driver driver = trip.getDriver();
        driver.setStatus("AVAILABLE");
        driver.setLastTripEndTime(LocalDateTime.now());

        driverRepository.save(driver);
        tripRepository.save(trip);

        // ✅ Notify USER
        if (trip.getBooking() != null && trip.getBooking().getUser() != null) {
            notificationService.createNotification(
                "Your trip from " + trip.getSource() + " to " + trip.getDestination() + " has been completed. Thank you!",
                null, trip.getBooking().getUser()
            );
        }

        // ✅ Notify DRIVER
        User driverUser = getDriverUser(driver);
        if (driverUser != null) {
            notificationService.createNotification(
                "Trip completed: " + trip.getSource() + " → " + trip.getDestination() + ". You are now available.",
                null, driverUser
            );
        }

        return trip;
    }

    // ✅ Scheduled job — runs every minute
    // Sends reminder to driver 30 minutes before trip start time
    @Scheduled(fixedRate = 60000)
    public void sendStartTimeReminders() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime in30Min = now.plusMinutes(30);
        LocalDateTime in31Min = now.plusMinutes(31);

        // Find all SCHEDULED trips starting in the next 30 minutes
        List<Trip> upcomingTrips = tripRepository
                .findByStatusAndStartTimeBetween("SCHEDULED", in30Min, in31Min);

        for (Trip trip : upcomingTrips) {
            Driver driver = trip.getDriver();
            User driverUser = getDriverUser(driver);
            if (driverUser != null) {
                notificationService.createNotification(
                    "⏰ Reminder: Your trip from " + trip.getSource()
                        + " → " + trip.getDestination()
                        + " starts in 30 minutes. Please be ready.",
                    null, driverUser
                );
            }
        }

        // Also notify when it's exactly start time (within 1 minute window)
        List<Trip> startingNow = tripRepository
                .findByStatusAndStartTimeBetween("SCHEDULED", now, now.plusMinutes(1));

        for (Trip trip : startingNow) {
            Driver driver = trip.getDriver();
            User driverUser = getDriverUser(driver);
            if (driverUser != null) {
                notificationService.createNotification(
                    "🚌 Your trip from " + trip.getSource()
                        + " → " + trip.getDestination()
                        + " is ready to start now. You can start the trip from your dashboard.",
                    null, driverUser
                );
            }

            // Also notify the passenger
            if (trip.getBooking() != null && trip.getBooking().getUser() != null) {
                notificationService.createNotification(
                    "Your driver is ready. Trip from " + trip.getSource()
                        + " → " + trip.getDestination()
                        + " can start now.",
                    null, trip.getBooking().getUser()
                );
            }
        }
    }

    // ✅ Helper — get User linked to Driver by phone number
    // Driver and User share the same phone number
    private User getDriverUser(Driver driver) {
        if (driver == null) return null;
        // Try driver.getUser() first
        if (driver.getUser() != null) return driver.getUser();
        // Fallback — find user by driver phone number
        return driverRepository.findUserByDriverPhone(driver.getPhoneNumber()).orElse(null);
    }

    public Map<String, Object> getTripStatus(Long tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));
        return Map.of("id", trip.getId(), "status", trip.getStatus());
    }

    public Page<Trip> getAllTrips(int page, int size, String status) {
        PageRequest pageable = PageRequest.of(page, size);
        if (status != null && !status.isEmpty()) {
            return tripRepository.findByStatus(status, pageable);
        }
        return tripRepository.findAll(pageable);
    }

    public long getTotalTrips() { return tripRepository.count(); }
    public long getOngoingTripsCount() { return tripRepository.countByStatus("ONGOING"); }
    public long getThisWeekTrips() {
        return tripRepository.countByCreatedAtAfter(LocalDateTime.now().minusDays(7));
    }

    public List<Trip> getTripsForLoggedDriver() {
        String phone = SecurityContextHolder.getContext().getAuthentication().getName();
        Driver driver = driverRepository.findByPhoneNumber(phone)
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        return tripRepository.findByDriverId(driver.getId());
    }

    public Driver getLiveDriverLocation(Long tripId) {
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new RuntimeException("Trip not found"));
        return trip.getDriver();
    }
}