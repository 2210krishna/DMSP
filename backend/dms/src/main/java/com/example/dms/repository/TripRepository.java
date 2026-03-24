package com.example.dms.repository;

import com.example.dms.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByDriverId(Long driverId);
    List<Trip> findByStatus(String status);
    Page<Trip> findByStatus(String status, Pageable pageable);
    long countByStatus(String status);
    long countByCreatedAtAfter(LocalDateTime dateTime);

    // ✅ Used for start-time reminder scheduler
    List<Trip> findByStatusAndStartTimeBetween(String status,
                                                LocalDateTime from,
                                                LocalDateTime to);

    @Query("SELECT COUNT(t) FROM Trip t WHERE t.driver.id = :driverId " +
           "AND t.status IN ('SCHEDULED', 'ONGOING') " +
           "AND FUNCTION('DATE', t.startTime) = FUNCTION('DATE', :tripDate)")
    long countActiveTripsOnSameDay(@Param("driverId") Long driverId,
                                   @Param("tripDate") LocalDateTime tripDate);

    @Query("SELECT t FROM Trip t WHERE t.driver.id = :driverId " +
           "AND t.status IN ('SCHEDULED', 'ONGOING') " +
           "ORDER BY t.startTime ASC")
    List<Trip> findActiveTripsForDriver(@Param("driverId") Long driverId);

    Optional<Trip> findByBookingId(Long bookingId);
}