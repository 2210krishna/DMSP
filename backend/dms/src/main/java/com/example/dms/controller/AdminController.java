package com.example.dms.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dms.entity.Driver;
import com.example.dms.entity.Trip;  // 🔥 ADD THIS IMPORT
import com.example.dms.service.AuthService;
import com.example.dms.service.DriverService;
import com.example.dms.service.TripService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminController {

    private final AuthService authService;
    private final DriverService driverService;
    private final TripService tripService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/register-driver")
    public Driver registerDriver(@RequestParam String phoneNumber,
                                 @RequestParam String name,
                                 @RequestParam String licenseNumber,           
                                 @RequestParam(required = false) String location  // ✅ NEW
                                ) {
        return authService.registerDriver(phoneNumber, name, licenseNumber,location);
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDrivers", driverService.getTotalDrivers());
        stats.put("ongoingDrivers", driverService.getOngoingDriversCount());
        stats.put("totalTrips", tripService.getTotalTrips());
        stats.put("ongoingTrips", tripService.getOngoingTripsCount());
        stats.put("thisWeekTrips", tripService.getThisWeekTrips());
        return stats;
    }

    // ✅ Get all trips for admin dashboard (pagination)
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/trips")
    public Page<Trip> getAllTrips(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status
    ) {
        return tripService.getAllTrips(page, size, status);
    }
}
