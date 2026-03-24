package com.example.dms.service;

import com.example.dms.entity.Driver;
import com.example.dms.repository.DriverRepository;
import com.example.dms.repository.TripRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DriverService {

    private final DriverRepository driverRepository;
    private final TripRepository tripRepository; // ✅ needed for same-day check

    private static final Map<String, double[]> TN_DISTRICTS = new HashMap<>();

    static {
        TN_DISTRICTS.put("Chennai",          new double[]{13.0827, 80.2707});
        TN_DISTRICTS.put("Coimbatore",       new double[]{11.0168, 76.9558});
        TN_DISTRICTS.put("Madurai",          new double[]{9.9252,  78.1198});
        TN_DISTRICTS.put("Tiruchirappalli",  new double[]{10.7905, 78.7047});
        TN_DISTRICTS.put("Salem",            new double[]{11.6643, 78.1460});
        TN_DISTRICTS.put("Tirunelveli",      new double[]{8.7139,  77.7567});
        TN_DISTRICTS.put("Vellore",          new double[]{12.9165, 79.1325});
        TN_DISTRICTS.put("Erode",            new double[]{11.3410, 77.7172});
        TN_DISTRICTS.put("Thoothukudi",      new double[]{8.7642,  78.1348});
        TN_DISTRICTS.put("Thanjavur",        new double[]{10.7870, 79.1378});
        TN_DISTRICTS.put("Dindigul",         new double[]{10.3624, 77.9695});
        TN_DISTRICTS.put("Tiruppur",         new double[]{11.1085, 77.3411});
        TN_DISTRICTS.put("Ranipet",          new double[]{12.9331, 79.3337});
        TN_DISTRICTS.put("Kancheepuram",     new double[]{12.8333, 79.7000});
        TN_DISTRICTS.put("Tiruvannamalai",   new double[]{12.2253, 79.0747});
        TN_DISTRICTS.put("Villupuram",       new double[]{11.9395, 79.4942});
        TN_DISTRICTS.put("Cuddalore",        new double[]{11.7480, 79.7714});
        TN_DISTRICTS.put("Nagapattinam",     new double[]{10.7672, 79.8449});
        TN_DISTRICTS.put("Tiruvarur",        new double[]{10.7731, 79.6364});
        TN_DISTRICTS.put("Pudukkottai",      new double[]{10.3797, 78.8201});
        TN_DISTRICTS.put("Sivaganga",        new double[]{9.8477,  78.4800});
        TN_DISTRICTS.put("Ramanathapuram",   new double[]{9.3639,  78.8395});
        TN_DISTRICTS.put("Virudhunagar",     new double[]{9.5851,  77.9624});
        TN_DISTRICTS.put("Theni",            new double[]{10.0105, 77.4770});
        TN_DISTRICTS.put("Namakkal",         new double[]{11.2195, 78.1673});
        TN_DISTRICTS.put("Krishnagiri",      new double[]{12.5186, 78.2137});
        TN_DISTRICTS.put("Dharmapuri",       new double[]{12.1277, 78.1582});
        TN_DISTRICTS.put("Kallakurichi",     new double[]{11.7380, 78.9596});
        TN_DISTRICTS.put("Ariyalur",         new double[]{11.1422, 79.0760});
        TN_DISTRICTS.put("Perambalur",       new double[]{11.2330, 78.8814});
        TN_DISTRICTS.put("Karur",            new double[]{10.9601, 78.0766});
        TN_DISTRICTS.put("Nilgiris",         new double[]{11.4916, 76.7337});
        TN_DISTRICTS.put("Tenkasi",          new double[]{8.9596,  77.3152});
        TN_DISTRICTS.put("Chengalpattu",     new double[]{12.6921, 79.9750});
        TN_DISTRICTS.put("Tirupattur",       new double[]{12.4963, 78.5631});
        TN_DISTRICTS.put("Mayiladuthurai",   new double[]{11.1035, 79.6511});
        TN_DISTRICTS.put("Kanyakumari",      new double[]{8.0883,  77.5385});
        TN_DISTRICTS.put("Tiruvallur",       new double[]{13.1434, 79.9079});
    }

    private double haversine(double lat1, double lon1, double lat2, double lon2) {
        double R = 6371;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private double distanceToSource(Driver driver, String sourceDistrict) {
        double[] sourceCoords = TN_DISTRICTS.get(sourceDistrict);
        if (sourceCoords == null) return Double.MAX_VALUE;

        if (driver.getCurrentLat() != 0 || driver.getCurrentLng() != 0) {
            return haversine(driver.getCurrentLat(), driver.getCurrentLng(),
                    sourceCoords[0], sourceCoords[1]);
        }

        if (driver.getLocation() != null && !driver.getLocation().isBlank()) {
            double[] baseCoords = TN_DISTRICTS.get(driver.getLocation());
            if (baseCoords != null) {
                return haversine(baseCoords[0], baseCoords[1],
                        sourceCoords[0], sourceCoords[1]);
            }
        }

        return Double.MAX_VALUE;
    }

    public Page<Driver> getDrivers(int page, int size) {
        return driverRepository.findAll(PageRequest.of(page, size));
    }

    public Driver updateStatus(Long id, String status) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setStatus(status);
        return driverRepository.save(driver);
    }

    public Driver selectBestDriver(LocalDateTime scheduledTime, String sourceDistrict) {

        List<Driver> availableDrivers = driverRepository.findByStatus("AVAILABLE");

        if (availableDrivers.isEmpty())
            throw new RuntimeException("No available drivers");

        System.out.println("=== Driver Selection for source: " + sourceDistrict + " ===");
        availableDrivers.forEach(d -> {
            double dist = distanceToSource(d, sourceDistrict);
            System.out.println("Driver: " + d.getName()
                    + " | Base Location: " + d.getLocation()
                    + " | Distance to source: " + dist + " km"
                    + " | LastTripEnd: " + d.getLastTripEndTime()
                    + " | HoursThisWeek: " + d.getTotalHoursLastWeek());
        });

        // ✅ Priority 1 — rest rule
        List<Driver> restedDrivers = availableDrivers.stream()
                .filter(driver -> {
                    if (driver.getLastTripEndTime() == null) return true;
                    long hours = Math.abs(Duration.between(
                            driver.getLastTripEndTime(), scheduledTime).toHours());
                    return hours >= 12;
                })
                .collect(Collectors.toList());

        List<Driver> afterRestRule = restedDrivers.isEmpty() ? availableDrivers : restedDrivers;

        if (restedDrivers.isEmpty()) {
            System.out.println("⚠️ No rested drivers — using all available.");
        }

        // ✅ Priority 2 — filter out drivers with a trip on the same day
        List<Driver> candidates = afterRestRule.stream()
                .filter(driver -> {
                    long sameDayTrips = tripRepository.countActiveTripsOnSameDay(
                            driver.getId(), scheduledTime);
                    return sameDayTrips == 0;
                })
                .collect(Collectors.toList());

        if (candidates.isEmpty()) {
            throw new RuntimeException(
                "No drivers available on " + scheduledTime.toLocalDate()
                + " — all drivers are already assigned trips on this date");
        }

        // ✅ Priority 3 — closest to source, then least workload
        return candidates.stream()
                .min(Comparator
                        .comparingDouble((Driver d) -> distanceToSource(d, sourceDistrict))
                        .thenComparingDouble(Driver::getTotalHoursLastWeek)
                        .thenComparingDouble(Driver::getTotalDistanceLastWeek))
                .orElseThrow(() -> new RuntimeException("No suitable driver found"));
    }

    public long getTotalDrivers() { return driverRepository.count(); }

    public long getOngoingDriversCount() { return driverRepository.countByStatus("ON_TRIP"); }

    public Driver updateMyLocation(double lat, double lng) {
        String phone = SecurityContextHolder
                .getContext().getAuthentication().getName();
        Driver driver = driverRepository.findByPhoneNumber(phone)
                .orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setCurrentLat(lat);
        driver.setCurrentLng(lng);
        return driverRepository.save(driver);
    }
}