package com.example.dms.service;

import com.example.dms.entity.Notification;
import com.example.dms.entity.User;
import com.example.dms.repository.NotificationRepository;
import com.example.dms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    // ✅ USER logs in with email, DRIVER/ADMIN with phone — try both
    private User getCurrentUser() {
        String principal = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByPhoneNumber(principal)
                .or(() -> userRepository.findByEmail(principal))
                .orElseThrow(() -> new RuntimeException("User not found: " + principal));
    }

    // ✅ Get role string from the User entity — always accurate
    private String getRoleOf(User user) {
        return user.getRole().name();
    }

    public List<Notification> getMyNotifications() {
        User user = getCurrentUser();
        return notificationRepository.findForUser(user, getRoleOf(user));
    }

    public long countUnread() {
        User user = getCurrentUser();
        return notificationRepository.countUnread(user, getRoleOf(user));
    }

    public void markAllRead() {
        User user = getCurrentUser();
        List<Notification> notifications = notificationRepository
                .findForUser(user, getRoleOf(user));
        notifications.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(notifications);
    }

    public Notification createNotification(String message, String targetRole, User targetUser) {
        return notificationRepository.save(
            Notification.builder()
                .message(message)
                .targetRole(targetRole)
                .user(targetUser)
                .read(false)
                .createdAt(LocalDateTime.now())
                .build()
        );
    }
}