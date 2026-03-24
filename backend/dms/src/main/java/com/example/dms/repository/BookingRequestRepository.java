package com.example.dms.repository;

import com.example.dms.entity.BookingRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRequestRepository
        extends JpaRepository<BookingRequest, Long> {

    List<BookingRequest> findByUserId(Long userId);

    List<BookingRequest> findByStatus(String status);
}