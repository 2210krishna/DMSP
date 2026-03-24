package com.example.dms.service;

import com.example.dms.entity.Driver;
import com.example.dms.repository.DriverRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverSchedulerService {

    private final DriverRepository driverRepository;

    @Scheduled(cron = "0 0 0 ? * SUN")
    public void resetWeeklyStats() {

        List<Driver> drivers = driverRepository.findAll();

        for (Driver driver : drivers) {
            driver.setTotalHoursLastWeek(0);
            driver.setTotalDistanceLastWeek(0);
        }

        driverRepository.saveAll(drivers);

        System.out.println("Weekly driver stats reset completed.");
    }
}