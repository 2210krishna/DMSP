package com.example.dms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.dms.entity.Driver;
import com.example.dms.entity.User;

public interface DriverRepository extends JpaRepository<Driver, Long> {

    Optional<Driver> findByPhoneNumber(String phoneNumber);

    List<Driver> findByStatus(String status);

    long countByStatus(String status);
    // ✅ Find the User linked to a driver by phone number
@Query("SELECT u FROM User u WHERE u.phoneNumber = :phone AND u.role = 'DRIVER'")
Optional<User> findUserByDriverPhone(@Param("phone") String phone);
}