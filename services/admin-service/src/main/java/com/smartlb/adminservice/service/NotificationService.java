package com.smartlb.adminservice.service;

import com.smartlb.adminservice.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface NotificationService {
    NotificationDto createNotification(NotificationRequest request);
    Page<NotificationDto> getNotificationsByUser(UUID userId, Pageable pageable);
    List<NotificationDto> getUnreadNotifications(UUID userId);
    NotificationDto markAsRead(UUID notificationId);
    void markAllAsRead(UUID userId);
    long countUnread(UUID userId);
}
