package com.example.dms.service;

import com.example.dms.entity.Trip;
import com.example.dms.repository.TripRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverNotificationScheduler {

    private final TripRepository tripRepository;

    @Scheduled(fixedRate = 60000)
    public void notifyDrivers() {

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime next8 = now.plusHours(8);

        List<Trip> trips = tripRepository.findByStatus("SCHEDULED");

        for (Trip trip : trips) {
            if (trip.getStartTime().isBefore(next8)
                    && trip.getStartTime().isAfter(now)) {

                System.out.println("Notify driver: "
                        + trip.getDriver().getPhoneNumber());
            }
        }
    }
}