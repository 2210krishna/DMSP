package com.example.dms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.dms.entity.Notification;
import com.example.dms.entity.User;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // ✅ FIX — also match when targetRole is null (user-specific notifications)
    @Query("SELECT n FROM Notification n WHERE " +
           "(n.user = :user) OR " +
           "(n.targetRole = :role) OR " +
           "(n.targetRole = 'ALL') " +
           "ORDER BY n.createdAt DESC")
    List<Notification> findForUser(@Param("user") User user, @Param("role") String role);

    @Query("SELECT COUNT(n) FROM Notification n WHERE " +
       "((n.user = :user) OR " +
       "(n.targetRole = :role) OR " +
       "(n.targetRole = 'ALL')) " +
       "AND n.read = false")  // ✅ 'read' not 'isRead' not 'is_read'
long countUnread(@Param("user") User user, @Param("role") String role);
}