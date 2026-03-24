package com.example.dms.controller;

import com.example.dms.entity.Driver;
import com.example.dms.entity.Trip;
import com.example.dms.service.DriverService;
import com.example.dms.service.TripService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DriverController {

    private final DriverService driverService;
    private final TripService tripService;

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public Page<Driver> getDrivers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return driverService.getDrivers(page, size);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/status")
    public Driver updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        return driverService.updateStatus(id, status);
    }

    @PreAuthorize("hasRole('DRIVER')")
    @PutMapping("/location")
    public Driver updateLocation(
            @RequestParam double lat,
            @RequestParam double lng) {

        return driverService.updateMyLocation(lat, lng);
    }

    @PreAuthorize("hasRole('DRIVER')")
    @GetMapping("/my-trips")
    public List<Trip> getMyTrips() {
        return tripService.getTripsForLoggedDriver();
    }
}